import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(__filename), '../..');
const UPLOAD_DIR = path.join(ROOT_DIR, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Inspect magic bytes to verify actual binary image format (JPEG, PNG, WebP).
 */
export function detectImageTypeFromBuffer(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: '.png', mime: 'image/png' };
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }

  return null;
}

/**
 * Storage abstraction (local storage for development; extensible for S3/Cloudinary).
 */
export async function saveProductImage({ buffer, originalName }) {
  const detected = detectImageTypeFromBuffer(buffer);
  if (!detected) {
    const err = new Error(
      'Invalid image file content. Only genuine JPEG, PNG, or WebP files are allowed.'
    );
    err.statusCode = 400;
    throw err;
  }

  const baseName = path
    .basename(originalName || 'image', path.extname(originalName || ''))
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 32);

  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  const safeFilename = `${baseName || 'swaggin'}-${uniqueSuffix}${detected.ext}`;
  const fullPath = path.join(UPLOAD_DIR, safeFilename);

  await fs.promises.writeFile(fullPath, buffer);

  return {
    url: `/uploads/${safeFilename}`,
    filename: safeFilename,
    mime: detected.mime,
  };
}

export async function deleteUploadedImage(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) {
    return false;
  }

  const filename = path.basename(imageUrl);
  const resolved = path.resolve(UPLOAD_DIR, filename);

  // Prevent path traversal outside uploads directory
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) {
    return false;
  }

  if (fs.existsSync(resolved)) {
    await fs.promises.unlink(resolved);
    return true;
  }

  return false;
}
