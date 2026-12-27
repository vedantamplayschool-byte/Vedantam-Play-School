import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import cloudinary from '../config/cloudinary.js';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
const safeName = name => name.replace(/[^a-z0-9._-]/gi, '-').toLowerCase();
const requestBaseUrl = req => env.publicApiUrl || `${req.protocol}://${req.get('host')}`;
const PHOTO_TARGET_BYTES = 200 * 1024;

// Keep animated GIFs and PDFs untouched. Student document scans use a
// readability-first profile; ordinary photos use a smaller, size-targeted profile.
async function prepareUpload(file, folder) {
  if (file.mimetype === 'application/pdf' || file.mimetype === 'image/gif') {
    return { buffer: file.buffer, extension: path.extname(file.originalname) || (file.mimetype === 'application/pdf' ? '.pdf' : '.gif'), compressed: false };
  }

  const isDocument = folder.startsWith('vedantam/student-docs');
  const image = sharp(file.buffer, { failOn: 'none' }).rotate();
  const metadata = await image.metadata();
  if (!metadata.width || !metadata.height) {
    return { buffer: file.buffer, extension: path.extname(file.originalname) || '.img', compressed: false };
  }

  if (isDocument) {
    // No hard size cap for identity documents/certificates. Retain detail and
    // only keep the optimized copy when it is smaller than the uploaded file.
    const optimized = await image.clone()
      .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 92, mozjpeg: true })
      .toBuffer();
    return optimized.length < file.buffer.length
      ? { buffer: optimized, extension: '.jpg', compressed: true }
      : { buffer: file.buffer, extension: path.extname(file.originalname) || '.img', compressed: false };
  }

  // Photos: progressively reduce quality, then dimensions, aiming for <=200 KB.
  let width = 1600;
  let output = file.buffer;
  for (const quality of [82, 76, 70, 64, 58]) {
    output = await image.clone()
      .resize({ width, height: width, fit: 'inside', withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toBuffer();
    if (output.length <= PHOTO_TARGET_BYTES) break;
    if (quality === 58 && width > 1200) width = 1200;
  }
  return output.length < file.buffer.length
    ? { buffer: output, extension: '.webp', compressed: true }
    : { buffer: file.buffer, extension: path.extname(file.originalname) || '.img', compressed: false };
}

export const uploadImage = async (file, folder = 'vedantam-play-school', req = null) => {
  if (!file) return null;
  const prepared = await prepareUpload(file, folder);
  const savedBytes = prepared.buffer.length;
  const savedPercent = file.buffer.length
    ? Math.max(0, Math.round((1 - savedBytes / file.buffer.length) * 100))
    : 0;
  console.info('[upload-compression]', {
    folder,
    originalBytes: file.buffer.length,
    storedBytes: savedBytes,
    savedBytes: Math.max(0, file.buffer.length - savedBytes),
    savedPercent,
    profile: folder.startsWith('vedantam/student-docs') ? 'document-readable' : 'photo-200kb-target'
  });

  if (!env.cloudinary.cloudName) {
    await fs.mkdir(uploadsDir, { recursive: true });
    const baseName = path.basename(file.originalname, path.extname(file.originalname));
    const filename = `${Date.now()}-${safeName(baseName)}${prepared.extension}`;
    await fs.writeFile(path.join(uploadsDir, filename), prepared.buffer);
    const urlPath = `/uploads/${filename}`;
    return { url: req ? `${requestBaseUrl(req)}${urlPath}` : urlPath, publicId: null };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (err, result) => err ? reject(err) : resolve({ url: result.secure_url, publicId: result.public_id })
    );
    stream.end(prepared.buffer);
  });
};
