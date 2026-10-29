/**
 * deduplicator.js
 * Identifies duplicate job versions and deletes obsolete/superseded
 * revisions within a company's flat directory.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

/**
 * Strips revision markers and date prefixes to get the core fingerprint of a design.
 * Preserves artboard/slide/page indices (-01, -02, etc.) so distinct pages are never
 * incorrectly treated as duplicate revisions of each other.
 *
 * E.g.: "OLYMPIC HOTEL Steakhouse Thursdays - v3-01.jpg" -> "olympic_hotel_steakhouse_thursdays_ab01"
 *       "OLYMPIC HOTEL Steakhouse Thursdays - v3-02.jpg" -> "olympic_hotel_steakhouse_thursdays_ab02"
 *       "34680 Vandana Turbonite Heater v2 FFF 745x605.pdf" -> "34680_turbonite_heater_745x605"
 */
export function extractDesignFingerprint(filename) {
  if (!filename) return "";
  let base = path.basename(filename, path.extname(filename)).toLowerCase();

  // Strip leading timestamps like [2026-10-27_10.44] or 2026-10-27_
  base = base.replace(/^\[?\d{4}[-_]\d{2}[-_]\d{2}[^\]]*\]?\s*/i, "");

  // Extract artboard / slide index if present (e.g. -01, -02, -04, _01, _02, _artboard1, _p1)
  let artboardTag = "";
  const artboardMatch = base.match(/(?:[-_](?:artboard|ab|page|p)?(\d{1,3}))$/i);
  if (artboardMatch) {
    artboardTag = "ab" + String(parseInt(artboardMatch[1], 10)).padStart(2, "0");
    base = base.slice(0, artboardMatch.index);
  }

  // Check for 4 to 6 digit job codes (e.g. 34680, 19091)
  const jobCodeMatch = base.match(/\b(\d{4,6})\b/);
  const jobCode = jobCodeMatch ? jobCodeMatch[1] : null;

  // Strip revision tags: v1, v2, v3, rev, revised, final, f, ff, fff, new, copy
  base = base.replace(/\b(v\d+|rev\d*|revised|final|fff?|new|copy|\(\d+\))\b/gi, " ");

  // Strip common packaging connector words
  base = base.replace(/\b(to\s+utech|to\s+uma|print\s+f|inner|cover)\b/gi, " ");

  // Keep dimensions if present (e.g. 745x605, 664x530)
  const dimMatch = base.match(/(\d{3,4}\s*[xX]\s*\d{3,4})/);
  const dimensions = dimMatch ? dimMatch[1].replace(/\s+/g, "") : "";

  // Normalize tokens
  const cleanTokens = base
    .replace(/[^a-z0-9]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter((t) => t.length > 2 && !["vandana", "creation", "pdf", "jpg", "png"].includes(t));

  let fp = "";
  if (jobCode) {
    // A job code + dimensions or top keywords form a unique design anchor
    fp = `${jobCode}_${cleanTokens.slice(0, 4).join("_")}${dimensions ? "_" + dimensions : ""}`;
  } else {
    fp = cleanTokens.slice(0, 5).join("_");
  }

  if (artboardTag) {
    fp += `_${artboardTag}`;
  }

  return fp;
}

/**
 * Extracts a numeric score representing the version or revision level.
 * Higher score = newer version.
 * e.g., v4-01 -> 4000, v3-01 -> 3000, v2 -> 2000, v1 -> 1000
 */
export function extractRevisionScore(filename) {
  if (!filename) return 0;
  let base = filename.replace(/\.[^/.]+$/, "");

  // If there's an artboard suffix like -01, -04 at the end, remove it so we can read the version tag
  base = base.replace(/(?:[-_](?:artboard|ab|page|p)?(\d{1,3}))$/i, "");

  // Match version patterns like v3, v2, rev2, v1
  const vMatch = base.match(/(?:^|[\s_ -])(?:v|rev)(\d+)(?:$|[\s_ -])/i);
  if (vMatch) {
    return parseInt(vMatch[1], 10) * 1000;
  }

  // Match explicit status tags
  if (/\bfinal\b/i.test(base)) return 99999;
  if (/\bfff\b/i.test(base)) return 88888;
  if (/\brev\b/i.test(base)) return 500;

  return 0;
}

/**
 * Calculates SHA256 of a buffer or file.
 */
export function getHash(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

/**
 * Evaluates an incoming file against the existing files in the company directory.
 * If older revisions exist, unlinks/deletes them and allows the newer file to be saved.
 * If incoming file is an older version than what exists on disk, skips it.
 * If exact identical file exists, flags it so it's not re-downloaded.
 *
 * @param {string} companyDir - Target directory path
 * @param {string} incomingFilename - Target filename
 * @param {Buffer} incomingBuffer - Incoming file buffer
 * @param {string|Date} [incomingTimestamp] - Timestamp of incoming message
 * @returns {{ isExactDuplicate: boolean, isOlderRevision?: boolean, purgedFiles: string[], fingerprint: string, existingFile?: string }}
 */
export function handleDeduplication(companyDir, incomingFilename, incomingBuffer, incomingTimestamp) {
  if (!fs.existsSync(companyDir)) {
    return { isExactDuplicate: false, purgedFiles: [], fingerprint: extractDesignFingerprint(incomingFilename) };
  }

  const incomingFp = extractDesignFingerprint(incomingFilename);
  const incomingExt = path.extname(incomingFilename).toLowerCase();
  const incomingSize = incomingBuffer.length;
  const purgedFiles = [];

  const existingFiles = fs.readdirSync(companyDir);
  for (const existingFile of existingFiles) {
    const existingPath = path.join(companyDir, existingFile);
    let stat;
    try {
      stat = fs.statSync(existingPath);
    } catch (e) {
      continue;
    }
    if (!stat.isFile()) continue;

    // 1. Exact duplicate check (same name + exact same size)
    if (existingFile.toLowerCase() === incomingFilename.toLowerCase() && stat.size === incomingSize) {
      return { isExactDuplicate: true, purgedFiles: [], fingerprint: incomingFp };
    }

    // 2. Revision check: same format type & matching design fingerprint
    const existingExt = path.extname(existingFile).toLowerCase();
    const existingFp = extractDesignFingerprint(existingFile);

    if (incomingFp && existingFp && incomingFp === existingFp && incomingExt === existingExt) {
      const incomingScore = extractRevisionScore(incomingFilename);
      const existingScore = extractRevisionScore(existingFile);

      // If existing file is already a higher/newer version, do not replace it with an older one!
      if (existingScore > incomingScore && incomingScore > 0) {
        return {
          isExactDuplicate: false,
          isOlderRevision: true,
          purgedFiles: [],
          fingerprint: incomingFp,
          existingFile
        };
      }

      // Incoming file is newer (or same score) -> purge older superseded file
      try {
        fs.unlinkSync(existingPath);
        purgedFiles.push(existingFile);
      } catch (err) {
        console.warn(`Could not purge old file ${existingFile}:`, err.message);
      }
    }
  }

  return {
    isExactDuplicate: false,
    purgedFiles,
    fingerprint: incomingFp
  };
}
