/**
 * Migrate legacy student document URLs to private storage.
 *
 * Safe by default: DRY RUN only. No legacy object is deleted or revoked.
 * To apply after backing up MongoDB and ensuring private Cloudinary storage:
 *   MIGRATE_PRIVATE_DOCS_CONFIRM=YES node src/scripts/migrateLegacyStudentDocuments.js
 *
 * This script requires the backend environment variables and a Cloudinary
 * account configured for authenticated assets. Local /uploads files can be
 * migrated only when their original files are present in backend/uploads.
 */
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import Student from '../models/Student.js';
import { env, validateEnv } from '../config/env.js';
import { savePrivateStudentDocument, deletePrivateStudentDocument, verifyPrivateStudentDocument } from '../services/privateStudentDocumentService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, '..', '..', 'uploads');
const apply = process.env.MIGRATE_PRIVATE_DOCS_CONFIRM === 'YES';
const isDryRun = !apply;

const mimeFrom = (fileType, url) => {
  const ext = path.extname(new URL(url).pathname).toLowerCase();
  if (ext === '.pdf') return 'application/pdf';
  if (ext === '.png') return 'image/png';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  return fileType === 'pdf' ? 'application/pdf' : 'image/jpeg';
};

async function readLegacyDocument(document) {
  if (!document.url) throw new Error('Legacy document has no URL');
  const url = new URL(document.url, 'http://localhost');
  if (url.pathname.startsWith('/uploads/')) {
    const filename = path.basename(url.pathname);
    if (!filename || filename !== path.basename(url.pathname)) throw new Error('Unsafe local upload path');
    const filepath = path.join(uploadsDir, filename);
    const stat = await fs.stat(filepath);
    if (stat.size > env.maxFileSizeMb * 1024 * 1024) throw new Error('Legacy file exceeds configured upload size limit');
    const buffer = await fs.readFile(filepath);
    return { buffer, mimetype: mimeFrom(document.fileType, url.href), originalname: document.label || filename };
  }
  if (url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com') {
    throw new Error('Only local /uploads and HTTPS Cloudinary legacy URLs are supported');
  }
  if (!url.pathname.includes('/upload/')) throw new Error('Unsupported Cloudinary asset URL');
  const response = await fetch(url.href, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Legacy Cloudinary asset returned HTTP ${response.status}`);
  const declaredLength = Number(response.headers.get('content-length') || 0);
  if (declaredLength > env.maxFileSizeMb * 1024 * 1024) throw new Error('Legacy file exceeds configured upload size limit');
  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of response.body) {
    totalBytes += chunk.length;
    if (totalBytes > env.maxFileSizeMb * 1024 * 1024) {
      await response.body.cancel().catch(() => {});
      throw new Error('Legacy file exceeds configured upload size limit');
    }
    chunks.push(chunk);
  }
  const buffer = Buffer.concat(chunks, totalBytes);
  const mimetype = mimeFrom(document.fileType, url.href);
  return { buffer, mimetype, originalname: document.label || path.basename(url.pathname) };
}

async function main() {
  validateEnv();
  if (apply && process.env.MIGRATE_PRIVATE_DOCS_BACKUP_VERIFIED !== 'YES') {
    throw new Error('Apply requires MIGRATE_PRIVATE_DOCS_BACKUP_VERIFIED=YES after a verified, restorable MongoDB backup.');
  }
  if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
    throw new Error('Cloudinary credentials are required. Configure authenticated private storage before migration.');
  }
  await mongoose.connect(env.mongodbUri);
  const cursor = Student.find({ 'documents.url': { $type: 'string', $ne: '' } })
    .select('+documents.storageKey +documents.mimeType +documents.originalName')
    .cursor();
  let examined = 0, eligible = 0, migrated = 0, skipped = 0;
  try {
    for await (const student of cursor) {
      for (const document of student.documents) {
        if (!document.url || document.isPrivate || document.storageKey) continue;
        examined++;
        try {
          const file = await readLegacyDocument(document);
          verifyPrivateStudentDocument(file);
          if (isDryRun) {
            eligible++;
            console.log(`DRY-RUN eligible student=${student._id} document=${document._id} bytes=${file.buffer.length}`);
            continue;
          }
          const stored = await savePrivateStudentDocument(file);
          const result = await Student.updateOne(
            { _id: student._id, 'documents._id': document._id, 'documents.isPrivate': { $ne: true }, 'documents.storageKey': { $exists: false } },
            { $set: {
              'documents.$.storageKey': stored.storageKey,
              'documents.$.mimeType': stored.mimeType,
              'documents.$.originalName': stored.originalName,
              'documents.$.fileType': stored.fileType,
              'documents.$.url': null,
              'documents.$.publicId': null,
              'documents.$.isPrivate': true
            } }
          );
          if (result.modifiedCount !== 1) {
            await deletePrivateStudentDocument(stored.storageKey);
            throw new Error('MongoDB document reference update did not match exactly one record; uploaded private copy rolled back');
          }
          migrated++;
          console.log(`MIGRATED student=${student._id} document=${document._id}`);
        } catch (error) {
          skipped++;
          console.error(`SKIPPED student=${student._id} document=${document._id}: ${error.message}`);
        }
      }
    }
  } finally {
    await cursor.close();
    await mongoose.disconnect();
  }
  console.log(JSON.stringify({ mode: isDryRun ? 'DRY_RUN' : 'APPLY', examined, eligible, migrated, skipped, originalsDeleted: 0 }, null, 2));
  if (skipped) process.exitCode = 2;
}
main().catch(async error => {
  console.error(error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
