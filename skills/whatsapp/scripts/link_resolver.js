/**
 * link_resolver.js
 * Resolves external links shared in Design Drop:
 * - Google Drive links: inspects metadata, skips duplicates if already downloaded via WhatsApp, downloads new files.
 * - Websites & Figma links: exports clean vector PDF captures.
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { checkFormatEligibility } from "./filter.js";

const execFileAsync = promisify(execFile);
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

/**
 * Extracts all URLs from a message text or caption.
 */
export function extractUrls(text) {
  if (!text) return [];
  const urlRegex = /(https?:\/\/[^\s]+)/gi;
  const matches = text.match(urlRegex) || [];
  return [...new Set(matches.map((u) => u.replace(/[),.]+$/, "")))];
}

/**
 * Detects if a URL is a Google Drive link.
 */
export function isGoogleDriveUrl(url) {
  return /drive\.google\.com/i.test(url);
}

/**
 * Detects if a URL is a Figma link.
 */
export function isFigmaUrl(url) {
  return /figma\.com\/(file|design|proto)\//i.test(url);
}

/**
 * Resolves Google Drive file ID.
 */
function extractDriveFileId(url) {
  const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (fileMatch) return fileMatch[1];
  const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/i);
  if (idMatch) return idMatch[1];
  return null;
}

/**
 * Exports a website or Figma link to PDF using headless Edge.
 * @param {string} url - Target URL
 * @param {string} destinationPdf - Target PDF path
 */
export async function convertWebOrFigmaToPdf(url, destinationPdf) {
  if (!fs.existsSync(EDGE_PATH)) {
    throw new Error(`Edge executable not found at ${EDGE_PATH}`);
  }

  const args = [
    "--headless",
    "--disable-gpu",
    "--no-sandbox",
    "--run-all-compositor-stages-before-draw",
    `--print-to-pdf=${destinationPdf}`,
    url
  ];

  await execFileAsync(EDGE_PATH, args, { timeout: 45000 });
  if (!fs.existsSync(destinationPdf) || fs.statSync(destinationPdf).size < 1000) {
    throw new Error("Failed to generate PDF from web link");
  }

  return destinationPdf;
}

/**
 * Resolves a Google Drive link, compares against existing local files,
 * and downloads only if new.
 * @param {string} url - Google Drive URL
 * @param {string} companyDir - Destination flat company directory
 * @returns {Promise<{ downloaded: boolean, skipped: boolean, filename: string, filePath?: string, reason: string }>}
 */
export async function resolveGoogleDriveFile(url, companyDir) {
  const fileId = extractDriveFileId(url);
  if (!fileId) {
    return {
      downloaded: false,
      skipped: true,
      filename: "unknown",
      reason: "Could not extract Google Drive file ID (may be a folder link)"
    };
  }

  const directUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;

  // 1. Fetch headers to inspect filename & size before downloading full payload
  let filename = `drive_asset_${fileId}.bin`;
  let expectedSize = 0;

  try {
    const headRes = await fetch(directUrl, { method: "HEAD", redirect: "follow" });
    const disposition = headRes.headers.get("content-disposition");
    if (disposition && disposition.includes("filename=")) {
      const match = disposition.match(/filename=["']?([^"';]+)["']?/);
      if (match) filename = match[1];
    }
    const len = headRes.headers.get("content-length");
    if (len) expectedSize = parseInt(len, 10);
  } catch (err) {
    // Fall back to attempting direct GET
  }

  // 2. Format filter: check if file is an excluded format (.ai, .psd, .mov, font)
  const filterVerdict = checkFormatEligibility({ filename });
  if (!filterVerdict.allowed) {
    return {
      downloaded: false,
      skipped: true,
      filename,
      reason: `Google Drive file skipped: ${filterVerdict.reason}`
    };
  }

  // 3. Duplicate check against files already downloaded from WhatsApp
  if (fs.existsSync(companyDir)) {
    const existingFiles = fs.readdirSync(companyDir);
    for (const f of existingFiles) {
      if (f.toLowerCase() === filename.toLowerCase()) {
        const localPath = path.join(companyDir, f);
        const stat = fs.statSync(localPath);
        // If file already exists with identical name and matching size
        if (expectedSize === 0 || Math.abs(stat.size - expectedSize) < 100) {
          return {
            downloaded: false,
            skipped: true,
            filename,
            reason: `Identical file already downloaded from WhatsApp (${filename}), skipping re-download`
          };
        }
      }
    }
  }

  // 4. Download new / revised file
  const destPath = path.join(companyDir, filename);
  const res = await fetch(directUrl);
  if (!res.ok) {
    throw new Error(`Google Drive download failed with HTTP ${res.status}`);
  }

  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  fs.writeFileSync(destPath, buffer);

  return {
    downloaded: true,
    skipped: false,
    filename,
    filePath: destPath,
    reason: "New file downloaded successfully from Google Drive"
  };
}
