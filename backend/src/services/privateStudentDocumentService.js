import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import cloudinary from '../config/cloudinary.js';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const privateRoot = path.resolve(__dirname, '..', '..', 'private-uploads', 'student-documents');
const allowed = {
  'application/pdf': { extension: '.pdf', resourceType: 'raw', signature: buffer => buffer.subarray(0, 5).toString() === '%PDF-' },
  'image/jpeg': { extension: '.jpg', resourceType: 'image', signature: buffer => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff },
  'image/png': { extension: '.png', resourceType: 'image', signature: buffer => buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  'image/gif': { extension: '.gif', resourceType: 'image', signature: buffer => ['GIF87a', 'GIF89a'].includes(buffer.subarray(0, 6).toString()) },
  'image/webp': { extension: '.webp', resourceType: 'image', signature: buffer => buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP' }
};

const httpError = (message, status) => Object.assign(new Error(message), { status });

export const storePrivateStudentDocument = async file => {
  if (!file?.buffer?.length) throw httpError('Document file is required', 400);
  const format = allowed[file.mimetype];
  if (!format || !format.signature(file.buffer)) {
    throw httpError('File content does not match an allowed PDF or image type', 400);
  }

  const storageKey = `${crypto.randomUUID()}${format.extension}`;
  if (env.cloudinary.cloudName) {
    const publicId = `vedantam/private-student-documents/${crypto.randomUUID()}`;
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({
        folder: 'vedant/private-student-documents',
        public_id: publicId.split('/').pop(),
        resource_type: format.resourceType,
        type: 'authenticated',
        access_mode: 'authenticated',
        overwrite: false
      }, (error, uploaded) => error ? reject(error) : resolve(uploaded));
      stream.end(file.buffer);
    });
    return {
      storageProvider: 'cloudinary',
      storageKey: null,
      publicId: result.public_id,
      resourceType: format.resourceType,
      format: format.extension.slice(1),
      fileType: format.resourceType === 'raw' ? 'pdf' : 'image'
    };
  }

  if (env.nodeEnv === 'production') {
    throw httpError('Private document storage is not configured. Configure authenticated Cloudinary storage before uploading student documents.', 503);
  }

  await fs.mkdir(privateRoot, { recursive: true, mode: 0o700 });
  const destination = path.join(privateRoot, storageKey);
  await fs.writeFile(destination, file.buffer, { flag: 'wx', mode: 0o600 });
  return {
    storageProvider: 'local',
    storageKey,
    publicId: null,
    resourceType: format.resourceType,
    format: format.extension.slice(1),
    fileType: format.resourceType === 'raw' ? 'pdf' : 'image'
  };
};

export const getPrivateStudentDocumentDelivery = doc => {
  if (doc.storageProvider === 'cloudinary') {
    if (!doc.publicId || !doc.resourceType || !doc.format) {
      throw httpError('Private document storage metadata is incomplete', 500);
    }
    const url = cloudinary.utils.private_download_url(doc.publicId, doc.format, {
      resource_type: doc.resourceType,
      type: 'authenticated',
      expires_at: Math.floor(Date.now() / 1000) + 60
    });
    return { type: 'redirect', url };
  }

  if (doc.storageProvider === 'local') {
    if (!doc.storageKey || path.basename(doc.storageKey) !== doc.storageKey) {
      throw httpError('Private document storage key is invalid', 500);
    }
    const filePath = path.resolve(privateRoot, doc.storageKey);
    if (!filePath.startsWith(privateRoot + path.sep)) {
      throw httpError('Invalid private document path', 400);
    }
    return { type: 'file', filePath };
  }

  throw httpError('This is a legacy document and has not yet been migrated to private storage', 410);
};
