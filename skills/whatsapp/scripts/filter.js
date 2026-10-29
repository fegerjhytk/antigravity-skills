/**
 * filter.js
 * Enforces strict format filtering for Design Drop assets.
 */

import path from "node:path";

export const EXCLUDED_EXTENSIONS = new Set([
  // Source files
  ".ai",
  ".eps",
  ".psd",
  ".cdr",
  ".indd",
  // Videos specifically excluded
  ".mov",
  // Fonts
  ".ttf",
  ".otf",
  ".woff",
  ".woff2",
  ".eot",
  ".fon",
  // Archives & executables
  ".zip",
  ".rar",
  ".7z",
  ".tar",
  ".gz",
  ".exe",
  ".bat",
  ".cmd",
  ".jsx",
  ".js"
]);

export const ALLOWED_EXTENSIONS = new Set([
  // High-res document images
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  // Videos
  ".mp4",
  // Print & Proof documents
  ".pdf"
]);

/**
 * Checks if a file / attachment is eligible for downloading.
 * @param {Object} item
 * @param {string} [item.filename]
 * @param {string} [item.mimetype]
 * @param {boolean} [item.isNormalChatImage] - True if regular inline compressed chat photo
 * @returns {{ allowed: boolean, reason: string }}
 */
export function checkFormatEligibility(item) {
  // 1. Exclude normal compressed inline chat images
  if (item.isNormalChatImage) {
    return {
      allowed: false,
      reason: "EXCLUDED: Compressed inline chat image (only uncompressed document formats are allowed)"
    };
  }

  const filename = item.filename || "";
  const ext = path.extname(filename).toLowerCase();

  // 2. Check excluded extensions
  if (EXCLUDED_EXTENSIONS.has(ext)) {
    return {
      allowed: false,
      reason: `EXCLUDED: File format '${ext}' is strictly prohibited (.ai, .psd, .mov, fonts are excluded)`
    };
  }

  // 3. Check allowed extensions
  if (ALLOWED_EXTENSIONS.has(ext)) {
    return {
      allowed: true,
      reason: `ALLOWED: '${ext}' is an approved format`
    };
  }

  // Check by MIME type if extension is missing
  if (item.mimetype) {
    const mime = item.mimetype.toLowerCase();
    if (mime.includes("pdf")) return { allowed: true, reason: "ALLOWED: PDF document" };
    if (mime.includes("video/mp4")) return { allowed: true, reason: "ALLOWED: MP4 video" };
    if (mime.includes("video/quicktime") || mime.includes(".mov")) {
      return { allowed: false, reason: "EXCLUDED: QuickTime (.mov) video" };
    }
    if (mime.startsWith("image/") && !item.isNormalChatImage) {
      return { allowed: true, reason: "ALLOWED: Document format image" };
    }
  }

  return {
    allowed: false,
    reason: `EXCLUDED: Unsupported or non-artwork file extension '${ext}'`
  };
}
