#!/usr/bin/env node
/**
 * run_designdrop_download.js
 * Unified automated download, classification, filtering, and deduplication
 * CLI engine for WhatsApp Design Drop (120363285849553764@g.us).
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { proto, downloadMediaMessage } from "@whiskeysockets/baileys";
import pino from "pino";
import { checkFormatEligibility } from "./filter.js";
import { classifyCompany } from "./company_classifier.js";
import { handleDeduplication } from "./deduplicator.js";
import {
  extractUrls,
  isGoogleDriveUrl,
  isFigmaUrl,
  convertWebOrFigmaToPdf,
  resolveGoogleDriveFile
} from "./link_resolver.js";

const DESIGN_DROP_JID = "120363285849553764@g.us";
const DESKTOP_ROOT = path.join(
  process.env.USERPROFILE || process.env.HOME || "C:\\Users\\DEEP",
  "Desktop",
  "DesignDrop"
);
const MANIFEST_PATH = path.join(DESKTOP_ROOT, "links_and_manifest.json");
const WHATSAPP_STORE_PATH = "C:\\Users\\DEEP\\.gemini\\config\\plugins\\whatsapp\\data\\messages.json";
const RETRY_MESSAGES_DIR = "C:\\Users\\DEEP\\.gemini\\config\\plugins\\whatsapp\\data\\retry-messages";

if (!fs.existsSync(DESKTOP_ROOT)) {
  fs.mkdirSync(DESKTOP_ROOT, { recursive: true });
}

// Load or initialize manifest ledger
let manifest = {
  lastUpdated: new Date().toISOString(),
  processedMessages: {},
  downloads: [],
  purgedRevisions: []
};
if (fs.existsSync(MANIFEST_PATH)) {
  try {
    manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf-8"));
  } catch (e) {}
}

function saveManifest() {
  manifest.lastUpdated = new Date().toISOString();
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), "utf-8");
}

/**
 * Process a single URL (Google Drive, Figma, or Web).
 */
export async function processUrl(url, context = {}) {
  const sender = context.sender || "Unknown";
  const timestamp = context.timestamp || new Date().toISOString();
  console.log(`\n🔗 Processing Link: ${url} (from: ${sender})`);

  // Classify company from context or URL
  const classification = await classifyCompany({
    filename: path.basename(url),
    caption: context.caption || url
  });

  const companyDir = path.join(DESKTOP_ROOT, classification.company);
  if (!fs.existsSync(companyDir)) fs.mkdirSync(companyDir, { recursive: true });

  if (isGoogleDriveUrl(url)) {
    console.log(`  📁 Detected Google Drive link -> Inspecting metadata for ${classification.displayName}...`);
    try {
      const result = await resolveGoogleDriveFile(url, companyDir);
      if (result.skipped) {
        console.log(`  ⏭️ ${result.reason}`);
      } else {
        console.log(`  ✅ Downloaded new file: ${result.filename} -> ${classification.company}/`);
        manifest.downloads.push({
          source: "GoogleDrive",
          company: classification.company,
          filename: result.filename,
          url,
          timestamp
        });
        saveManifest();
      }
      return result;
    } catch (err) {
      console.error(`  ❌ Error processing Google Drive link: ${err.message}`);
      return { error: err.message };
    }
  }

  if (isFigmaUrl(url) || /^https?:\/\//i.test(url)) {
    const isFigma = isFigmaUrl(url);
    const label = isFigma ? "Figma Design Link" : "Website Reference";
    console.log(`  📄 Detected ${label} -> Converting to PDF for ${classification.displayName}...`);

    const dateStamp = new Date().toISOString().slice(0, 10);
    const safeTitle = (context.caption || "reference")
      .slice(0, 30)
      .replace(/[^a-zA-Z0-9_-]/g, "_");
    const pdfName = `${classification.company}_${safeTitle}_${dateStamp}.pdf`;
    const targetPdfPath = path.join(companyDir, pdfName);

    try {
      await convertWebOrFigmaToPdf(url, targetPdfPath);
      console.log(`  ✅ Saved clean PDF: ${pdfName} -> ${classification.company}/`);
      manifest.downloads.push({
        source: isFigma ? "Figma" : "Website",
        company: classification.company,
        filename: pdfName,
        url,
        timestamp
      });
      saveManifest();
      return { downloaded: true, filename: pdfName, company: classification.company };
    } catch (err) {
      console.error(`  ❌ Error generating PDF: ${err.message}`);
      return { error: err.message };
    }
  }

  return { skipped: true, reason: "Unhandled URL type" };
}

/**
 * Process a file asset (buffer + filename + metadata).
 */
export async function processFileAsset({ filename, buffer, caption, mimetype, isNormalChatImage, sender, timestamp }) {
  console.log(`\n📦 Ingesting Asset: ${filename || "unnamed"} (${buffer?.length || 0} bytes)`);

  // 1. Strict Format Filter
  const verdict = checkFormatEligibility({ filename, mimetype, isNormalChatImage });
  if (!verdict.allowed) {
    console.log(`  🚫 Skipped: ${verdict.reason}`);
    return { skipped: true, reason: verdict.reason };
  }

  // 2. Company Classification
  const classification = await classifyCompany({ filename, caption, buffer, mimetype });
  const companyDir = path.join(DESKTOP_ROOT, classification.company);
  if (!fs.existsSync(companyDir)) fs.mkdirSync(companyDir, { recursive: true });

  console.log(`  🏢 Classified Company: ${classification.displayName} (${classification.tier})`);

  // 3. Deduplication & Revision Purge
  const dedupResult = handleDeduplication(companyDir, filename, buffer);
  if (dedupResult.isExactDuplicate) {
    console.log(`  ⏭️ Skipped: Exact identical file already exists in ${classification.company}/`);
    return { skipped: true, reason: "Exact duplicate already present" };
  }

  if (dedupResult.isOlderRevision) {
    console.log(`  ⏭️ Skipped: Newer revision already exists in ${classification.company}/ (${dedupResult.existingFile})`);
    return { skipped: true, reason: `Newer revision ${dedupResult.existingFile} already present` };
  }

  if (dedupResult.purgedFiles.length > 0) {
    console.log(`  🗑️ Purged obsolete revisions: ${dedupResult.purgedFiles.join(", ")}`);
    manifest.purgedRevisions.push({
      company: classification.company,
      newFile: filename,
      purged: dedupResult.purgedFiles,
      timestamp: new Date().toISOString()
    });
  }

  // 4. Save directly into flat company folder
  const destination = path.join(companyDir, filename);
  fs.writeFileSync(destination, buffer);
  console.log(`  ✅ Saved directly to: ${destination}`);

  manifest.downloads.push({
    source: "WhatsAppAttachment",
    company: classification.company,
    filename,
    size: buffer.length,
    sender: sender || "Unknown",
    timestamp: timestamp || new Date().toISOString()
  });
  saveManifest();

  return {
    downloaded: true,
    company: classification.company,
    filename,
    destination,
    purged: dedupResult.purgedFiles
  };
}

/**
 * Main batch sync from WhatsApp messages store.
 */
export async function syncDesignDrop(options = {}) {
  console.log("==================================================");
  console.log("   Design Drop Downloader & Company Organizer    ");
  console.log("==================================================");
  console.log(`Output Directory: ${DESKTOP_ROOT}\n`);

  if (!fs.existsSync(WHATSAPP_STORE_PATH)) {
    console.log("No WhatsApp messages store found. Waiting for incoming drops.");
    return;
  }

  let store;
  try {
    store = JSON.parse(fs.readFileSync(WHATSAPP_STORE_PATH, "utf-8"));
  } catch (e) {
    console.error("Failed to read messages.json:", e.message);
    return;
  }

  const messages = store.messages?.[DESIGN_DROP_JID] || [];
  console.log(`Found ${messages.length} message(s) in Design Drop history.`);

  // Calculate local IST calendar dates
  const now = new Date();
  const todayStr = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const yesterdayDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayStr = yesterdayDate.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

  let targetDate = null;
  let targetLabel = "all history";
  if (options.yesterday) {
    targetDate = yesterdayStr;
    targetLabel = `yesterday (${yesterdayStr})`;
  } else if (options.today) {
    targetDate = todayStr;
    targetLabel = `today (${todayStr})`;
  } else if (options.date) {
    targetDate = options.date;
    targetLabel = `date ${options.date}`;
  }

  const filteredMessages = messages.filter((m) => {
    if (!targetDate) return true;
    const msgDate = new Date(m.time).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    return msgDate === targetDate;
  });

  if (targetDate) {
    console.log(`Filtered to ${filteredMessages.length} message(s) from ${targetLabel}.`);
  }

  let newDownloadsCount = 0;
  let skippedDuplicatesCount = 0;
  let purgedCount = 0;

  for (const m of filteredMessages) {
    if (!options.force && manifest.processedMessages[m.id]) {
      console.log(`\n⏩ Message ${m.id} already processed. Skipping.`);
      continue;
    }

    // 1. Process any URLs in text or caption
    const text = m.text || "";
    const urls = extractUrls(text);
    for (const url of urls) {
      await processUrl(url, {
        sender: m.sender,
        timestamp: m.time,
        caption: text
      });
    }

    // 2. Process media attachment if present
    const hash = crypto.createHash("sha256").update(m.id).digest("hex");
    const binPath = path.join(RETRY_MESSAGES_DIR, `${hash}.bin`);
    if (fs.existsSync(binPath)) {
      try {
        const rawBuf = fs.readFileSync(binPath);
        const decoded = proto.Message.decode(rawBuf);

        if (decoded.imageMessage) {
          const res = await processFileAsset({
            filename: "inline_chat_preview.jpg",
            buffer: Buffer.alloc(10),
            isNormalChatImage: true,
            caption: decoded.imageMessage.caption || "",
            sender: m.sender,
            timestamp: m.time
          });
          if (res.skipped) skippedDuplicatesCount++;
        } else if (decoded.documentMessage) {
          const doc = decoded.documentMessage;
          const filename = doc.fileName || `document_${m.id}.bin`;
          const mimetype = doc.mimetype || "application/octet-stream";
          console.log(`\n📥 Downloading Document: ${filename} (${doc.fileLength} bytes)...`);
          const fileBuffer = await downloadMediaMessage(
            { key: { remoteJid: DESIGN_DROP_JID, id: m.id }, message: decoded },
            "buffer",
            {},
            { logger: pino({ level: "silent" }) }
          );
          const res = await processFileAsset({
            filename,
            buffer: fileBuffer,
            caption: doc.caption || filename,
            mimetype,
            isNormalChatImage: false,
            sender: m.sender,
            timestamp: m.time
          });
          if (res.downloaded) newDownloadsCount++;
          if (res.skipped) skippedDuplicatesCount++;
          if (res.purged && res.purged.length > 0) purgedCount += res.purged.length;
        }
      } catch (err) {
        console.error(`  ❌ Failed to download message ${m.id}: ${err.message}`);
      }
    }

    manifest.processedMessages[m.id] = {
      sender: m.sender,
      time: m.time,
      processedAt: new Date().toISOString()
    };
    saveManifest();
  }

  console.log("\n==================================================");
  console.log("   Test Run / Sync Execution Summary             ");
  console.log("==================================================");
  console.log(`✅ Active downloads saved: ${newDownloadsCount}`);
  console.log(`🗑️ Older repeated versions purged: ${purgedCount}`);
  console.log(`⏭️ Skipped duplicate/invalid files: ${skippedDuplicatesCount}`);
  console.log(`📁 Files organized in: ${DESKTOP_ROOT}`);
  console.log("✨ All valid assets categorized into flat company folders.");
}

// Parse CLI Flags
const isMain = process.argv[1] && path.basename(process.argv[1]).includes("run_designdrop_download");

if (isMain) {
  const args = process.argv.slice(2);
  let urlArg = null;
  let watchMode = false;
  let fromText = null;
  let forceMode = false;
  let todayMode = false;
  let yesterdayMode = false;
  let dateArg = null;
  let cleanMode = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--url" && args[i + 1]) {
      urlArg = args[++i];
    } else if (args[i] === "--watch") {
      watchMode = true;
    } else if (args[i] === "--from-text" && args[i + 1]) {
      fromText = args[++i];
    } else if (args[i] === "--force") {
      forceMode = true;
    } else if (args[i] === "--today") {
      todayMode = true;
    } else if (args[i] === "--yesterday") {
      yesterdayMode = true;
    } else if (args[i] === "--date" && args[i + 1]) {
      dateArg = args[++i];
    } else if (args[i] === "--clean") {
      cleanMode = true;
    }
  }

  if (cleanMode) {
    console.log("🧹 Cleaning Desktop DesignDrop directory for fresh run...");
    if (fs.existsSync(DESKTOP_ROOT)) {
      const items = fs.readdirSync(DESKTOP_ROOT);
      for (const item of items) {
        fs.rmSync(path.join(DESKTOP_ROOT, item), { recursive: true, force: true });
      }
    }
    manifest = {
      lastUpdated: new Date().toISOString(),
      processedMessages: {},
      downloads: [],
      purgedRevisions: []
    };
    saveManifest();
    console.log("✅ Directory cleaned.");
  }

  const syncOpts = {
    force: forceMode,
    today: todayMode,
    yesterday: yesterdayMode,
    date: dateArg
  };

  if (urlArg) {
    processUrl(urlArg, { sender: "CLI User" }).then(() => process.exit(0));
  } else if (fromText) {
    const urls = extractUrls(fromText);
    console.log(`Extracted ${urls.length} link(s) from provided text.`);
    (async () => {
      for (const u of urls) {
        await processUrl(u, { caption: fromText });
      }
    })().then(() => process.exit(0));
  } else if (watchMode) {
    console.log("Watching Design Drop for new artwork drops (polling every 10s)...");
    setInterval(() => {
      syncDesignDrop(syncOpts).catch(console.error);
    }, 10000);
    syncDesignDrop(syncOpts).catch(console.error);
  } else {
    syncDesignDrop(syncOpts).then(() => process.exit(0));
  }
}
