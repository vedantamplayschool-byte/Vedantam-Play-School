import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';
import cloudinary from '../config/cloudinary.js';
import { env } from '../config/env.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const privateDir = path.resolve(process.env.PRIVATE_UPLOADS_DIR || path.join(here, '..', '..', '..', '..', 'vedantam-private-uploads'));
const signatures = [
  { mime: 'application/pdf', test: b => b.length >= 5 && b.subarray(0,5).toString('ascii') === '%PDF-' },
  { mime: 'image/jpeg', test: b => b.length >= 3 && b[0] === 255 && b[1] === 216 && b[2] === 255 },
  { mime: 'image/png', test: b => b.length >= 8 && b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) },
  { mime: 'image/gif', test: b => b.length >= 6 && ['GIF87a','GIF89a'].includes(b.subarray(0,6).toString('ascii')) },
  { mime: 'image/webp', test: b => b.length >= 12 && b.subarray(0,4).toString('ascii') === 'RIFF' && b.subarray(8,12).toString('ascii') === 'WEBP' }
];
export const verifyPrivateStudentDocument = file => {
  if (!file?.buffer?.length) throw Object.assign(new Error('Document file is empty'), { status: 400 });
  const sig = signatures.find(x => x.test(file.buffer));
  if (!sig || sig.mime !== file.mimetype) throw Object.assign(new Error('File content does not match an allowed PDF or image type'), { status: 400 });
  return sig.mime;
};
export const savePrivateStudentDocument = async file => {
  const mimeType = verifyPrivateStudentDocument(file);
  const ext = mimeType === 'application/pdf' ? 'pdf' : mimeType === 'image/jpeg' ? 'jpg' : mimeType === 'image/png' ? 'png' : mimeType === 'image/gif' ? 'gif' : 'webp';
  const id = randomUUID();
  const originalName = path.basename(file.originalname || `document.${ext}`).replace(/[^a-z0-9._-]/gi, '-').slice(0,120);
  if (env.cloudinary.cloudName) {
    const resourceType = ext === 'pdf' ? 'raw' : 'image';
    const result = await new Promise((resolve,reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder:'vedantam/private-student-docs', public_id:id, resource_type:resourceType, type:'authenticated', access_mode:'authenticated', overwrite:false }, (err,data) => err ? reject(err) : resolve(data));
      stream.end(file.buffer);
    });
    return { storageKey:`cloudinary:${resourceType}:${result.public_id}:${ext}`, mimeType, originalName, fileType:ext === 'pdf' ? 'pdf' : 'image' };
  }
  if (env.nodeEnv === 'production') throw Object.assign(new Error('Private cloud storage is not configured; refusing to store student documents on ephemeral or web-served disk.'), { status: 503 });
  await fs.mkdir(privateDir,{recursive:true,mode:0o700});
  await fs.writeFile(path.join(privateDir,`${id}.${ext}`),file.buffer,{flag:'wx',mode:0o600});
  return { storageKey:`local:${id}.${ext}`, mimeType, originalName, fileType:ext === 'pdf' ? 'pdf' : 'image' };
};
export const deletePrivateStudentDocument = async storageKey => {
  if (!storageKey) return;
  if (storageKey.startsWith('local:')) {
    const filename = storageKey.slice(6);
    if (!/^[a-f0-9-]{36}\\.(pdf|jpg|png|gif|webp)$/i.test(filename)) throw new Error('Invalid private document reference');
    await fs.unlink(path.join(privateDir, filename)).catch(error => { if (error.code !== 'ENOENT') throw error; });
    return;
  }
  const match = storageKey.match(/^cloudinary:(image|raw):([a-zA-Z0-9_/-]+):(pdf|jpg|png|gif|webp)$/);
  if (!match) throw new Error('Invalid private document reference');
  const [, resourceType, publicId] = match;
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, type: 'authenticated', invalidate: true });
};
export const deliverPrivateStudentDocument = async (document,res) => {
  if (!document?.storageKey) throw Object.assign(new Error('Legacy public document requires migration before private download.'),{status:409});
  const key = document.storageKey;
  if (key.startsWith('local:')) {
    const filename = key.slice(6);
    if (!/^[a-f0-9-]{36}\.(pdf|jpg|png|gif|webp)$/i.test(filename)) throw Object.assign(new Error('Invalid private document reference'),{status:400});
    const bytes = await fs.readFile(path.join(privateDir,filename));
    res.set({ 'Content-Type':document.mimeType || 'application/octet-stream', 'Content-Length':String(bytes.length), 'Content-Disposition':`attachment; filename="${(document.originalName || 'student-document').replace(/["\\\\\r\n]/g,'-')}"`, 'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff' });
    return res.status(200).send(bytes);
  }
  const match = key.match(/^cloudinary:(image|raw):([a-zA-Z0-9_/-]+):(pdf|jpg|png|gif|webp)$/);
  if (!match) throw Object.assign(new Error('Invalid private document reference'),{status:400});
  const [,resourceType,publicId,format] = match;
  const url = cloudinary.utils.private_download_url(publicId,format,{resource_type:resourceType,type:'authenticated',attachment:true,expires_at:Math.floor(Date.now()/1000)+60});
  res.set({ 'Cache-Control':'private, no-store', 'Referrer-Policy':'no-referrer' });
  return res.redirect(302,url);
};
