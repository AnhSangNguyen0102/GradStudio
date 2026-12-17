import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB (5,242,880 bytes)

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const SAFE_STORED_NAME_RE = /^[A-Za-z0-9._-]+$/;

// Minimal 1x1 valid image fallbacks used only when serving seeded photo rows
// that do not yet have a physical file written in UPLOAD_DIR (e.g. fresh seed).
const FALLBACK_IMAGES = {
  'image/png': Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
    0xde, 0x00, 0x00, 0x00, 0x0c, 0x49, 0x44, 0x41, 0x54, 0x08, 0xd7, 0x63, 0xf8, 0xcf, 0xc0, 0x00,
    0x00, 0x03, 0x01, 0x01, 0x00, 0x18, 0xdd, 0x8d, 0xb0, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e,
    0x44, 0xae, 0x42, 0x60, 0x82,
  ]),
  'image/jpeg': Buffer.from([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01,
    0x00, 0x01, 0x00, 0x00, 0xff, 0xd9,
  ]),
  'image/webp': Buffer.from([
    0x52, 0x49, 0x46, 0x46, 0x14, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x4c,
    0x08, 0x00, 0x00, 0x00, 0x2f, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  ]),
};

/**
 * S5: Detect allowed image format strictly from file magic bytes,
 * never trusting the client's filename extension or Content-Type header.
 */
export function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 3) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: 'image/jpeg', ext: '.jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: '.png' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: '.webp' };
  }

  return null;
}

/**
 * Display-only filename sanitized for metadata responses (never used as a disk path).
 */
export function sanitizeDisplayFilename(rawName, fallbackExt) {
  const base = path.basename(String(rawName || '').replace(/\\/g, '/'));
  const cleaned = base.replace(/[\r\n\0]/g, '').trim();
  if (!cleaned || cleaned === '.' || cleaned === '..') {
    return `preview${fallbackExt}`;
  }
  return cleaned.slice(0, 120);
}

/**
 * Resolves a server-generated storedFilename strictly inside config.uploadDir.
 */
export function resolveUploadPath(storedFilename) {
  if (
    typeof storedFilename !== 'string' ||
    !SAFE_STORED_NAME_RE.test(storedFilename) ||
    storedFilename.includes('..')
  ) {
    return null;
  }
  const uploadRoot = path.resolve(config.uploadDir);
  const candidate = path.resolve(uploadRoot, path.basename(storedFilename));
  const prefix = uploadRoot.endsWith(path.sep) ? uploadRoot : `${uploadRoot}${path.sep}`;
  if (!candidate.startsWith(prefix)) {
    return null;
  }
  return candidate;
}

export async function writeUploadedImage(buffer, ext) {
  const uploadRoot = path.resolve(config.uploadDir);
  await fs.mkdir(uploadRoot, { recursive: true });
  const storedFilename = `${crypto.randomUUID()}${ext}`;
  const fullPath = resolveUploadPath(storedFilename);
  await fs.writeFile(fullPath, buffer);
  return {
    storedFilename,
    sizeBytes: buffer.length,
    fullPath,
  };
}

export async function removeUploadedImage(storedFilename) {
  const fullPath = resolveUploadPath(storedFilename);
  if (!fullPath) return;
  await fs.unlink(fullPath).catch(() => {});
}

export async function readPhotoBytes(photo) {
  const safeMime = ALLOWED_MIME_TYPES.has(photo.mimeType)
    ? photo.mimeType
    : inferMime(photo.filename);

  if (photo.storedFilename) {
    const fullPath = resolveUploadPath(photo.storedFilename);
    if (fullPath) {
      try {
        const buffer = await fs.readFile(fullPath);
        return { buffer, mimeType: safeMime };
      } catch (err) {
        if (err?.code !== 'ENOENT') throw err;
      }
    }
  }

  // Fallback for seeded preview rows without physical files in UPLOAD_DIR
  const fallback = FALLBACK_IMAGES[safeMime] || FALLBACK_IMAGES['image/png'];
  return { buffer: fallback, mimeType: safeMime };
}

function inferMime(filename = '') {
  const lower = String(filename).toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/png';
}
