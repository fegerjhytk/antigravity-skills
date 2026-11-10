#!/usr/bin/env node
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const homeDir = process.env.USERPROFILE || process.env.HOME || "C:/Users/DEEP";
const contactsPath = path.join(__dirname, "contacts.json");
const sendScriptPath = path.join(homeDir, ".gemini/config/plugins/whatsapp/send.js");
const messagesStorePath = path.join(homeDir, ".gemini/config/plugins/whatsapp/data/messages.json");
const DESIGN_DROP_JID = "120363285849553764@g.us";

// Design Drop Coordinators shorthand mapping:
// Passing "a", "anjali", "m", "mahir", "s", "sonal", "ak", "akshay" automatically
// sends to Design Drop (both images + docs) and tags that coordinator at the end!
const DESIGN_DROP_COORDINATORS = {
  a: "anjali",
  anjali: "anjali",
  angli: "anjali",
  m: "mahir",
  mahir: "mahir",
  maahir: "mahir",
  s: "sonal",
  sonal: "sonal",
  ak: "akshay",
  akshay: "akshay",
};

// Parse CLI arguments
const args = process.argv.slice(2);
let toArg = null;
let format = "jpg"; // Default is always JPEG unless explicitly mentioned (e.g. png, pdf)
let ppi = 300;
let artboards = "all";
let destFolder = null;
let sendMode = "auto"; // "auto" => "both" for Design Drop group, "image" for normal contacts
let tagArg = null;     // Optional person to tag at the end (especially in Design Drop group)
let forceDm = false;   // Set --dm if user explicitly wants to DM a coordinator instead of Design Drop

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--to" && args[i + 1]) {
    toArg = args[i + 1];
    i++;
  } else if (args[i] === "--format" && args[i + 1]) {
    format = args[i + 1].toLowerCase();
    if (format === "jpeg") format = "jpg";
    i++;
  } else if (args[i] === "--ppi" && args[i + 1]) {
    ppi = parseInt(args[i + 1], 10);
    i++;
  } else if (args[i] === "--artboards" && args[i + 1]) {
    artboards = args[i + 1];
    i++;
  } else if (args[i] === "--dest" && args[i + 1]) {
    destFolder = args[i + 1];
    i++;
  } else if (args[i] === "--send-mode" && args[i + 1]) {
    sendMode = args[i + 1].toLowerCase();
    i++;
  } else if (args[i] === "--tag" && args[i + 1]) {
    tagArg = args[i + 1];
    i++;
  } else if (args[i] === "--dm") {
    forceDm = true;
  }
}

if (destFolder && /drive|cloudstorage|dropbox|onedrive|\/volumes\//i.test(destFolder)) {
  console.error(JSON.stringify({ error: "STRICT ZERO-DRIVE POLICY: Exporting or uploading to any Drive/CloudStorage is forbidden. Only ~/Desktop is allowed." }));
  process.exit(1);
}

if (!toArg) {
  console.error(JSON.stringify({ error: "Missing --to argument (person name or phone number)" }));
  process.exit(1);
}

// Support ultra-short inline syntax like --to "a 2,4" or --to "mahir 1-3"
const inlineMatch = toArg.trim().match(/^([a-zA-Z]+)\s+([\d,\-\s]+|active)$/);
if (inlineMatch && artboards === "all") {
  toArg = inlineMatch[1];
  artboards = inlineMatch[2].replace(/\s+/g, "");
}

// Helper to resolve a name/number/JID from contacts.json or messages.json
let contacts = {};
if (fs.existsSync(contactsPath)) {
  try {
    contacts = JSON.parse(fs.readFileSync(contactsPath, "utf-8"));
  } catch (e) {}
}

function resolveContactOrJid(query) {
  if (!query) return null;
  const cleaned = query.trim().replace(/^@/, "");
  const lower = cleaned.toLowerCase();
  const canonical = DESIGN_DROP_COORDINATORS[lower] || lower;

  if (contacts[canonical]) {
    return contacts[canonical];
  }
  if (contacts[lower]) {
    return contacts[lower];
  }
  if (cleaned.includes("@")) {
    return cleaned;
  }

  // Also check known chat names & indexed group participants in messages.json
  if (fs.existsSync(messagesStorePath)) {
    try {
      const store = JSON.parse(fs.readFileSync(messagesStorePath, "utf-8"));
      if (store.contacts?.[canonical]) return store.contacts[canonical];
      if (store.contacts?.[lower]) return store.contacts[lower];
      for (const [jid, chat] of Object.entries(store.chats || {})) {
        if (chat?.name) {
          const chatLower = chat.name.trim().toLowerCase();
          if (chatLower === canonical || chatLower === lower || chatLower.startsWith(canonical + " ")) {
            return jid;
          }
        }
      }
    } catch (e) {}
  }

  const digitsOnly = cleaned.replace(/\D/g, "");
  if (digitsOnly.length >= 10) {
    // Check if this numeric ID appears as a @lid in Design Drop messages
    if (fs.existsSync(messagesStorePath)) {
      try {
        const store = JSON.parse(fs.readFileSync(messagesStorePath, "utf-8"));
        if (store.chats?.[`${digitsOnly}@lid`]) {
          return `${digitsOnly}@lid`;
        }
        const groupMsgs = store.messages?.[DESIGN_DROP_JID] || [];
        if (groupMsgs.some((m) => m.text && m.text.includes(`@${digitsOnly}`))) {
          return `${digitsOnly}@lid`;
        }
      } catch (e) {}
    }
    return digitsOnly;
  }
  return null;
}

// 1. Resolve Recipient & Coordinator Shorthand
let normalizedQuery = toArg.trim().toLowerCase();
if (!forceDm && DESIGN_DROP_COORDINATORS[normalizedQuery]) {
  const coordName = DESIGN_DROP_COORDINATORS[normalizedQuery];
  if (!tagArg) tagArg = coordName;
  toArg = "Design Drop";
  normalizedQuery = "design drop";
}

const targetPhone = resolveContactOrJid(toArg);

if (!targetPhone) {
  console.log(JSON.stringify({
    status: "NEED_PHONE_NUMBER",
    error: `Contact "${toArg}" was not found in your saved address book.`,
    prompt: `Please provide the phone number with country code for "${toArg}" (e.g. +91 98765 43210).`
  }));
  process.exit(0);
}

// Resolve optional --tag recipient
let tagJid = null;
if (tagArg) {
  const resolvedTag = resolveContactOrJid(tagArg);
  if (!resolvedTag) {
    console.log(JSON.stringify({
      status: "NEED_TAG_CONTACT",
      error: `Tag contact "${tagArg}" was not found in your saved address book.`,
      prompt: `Please provide the phone number or WhatsApp ID for "${tagArg}" so I can tag them.`
    }));
    process.exit(0);
  }
  tagJid = resolvedTag.includes("@") ? resolvedTag : `${resolvedTag}@s.whatsapp.net`;
}

// Resolve "auto" sendMode:
// - Design Drop group ("design drop", "designdrop", or JID 120363285849553764@g.us) => "both" (All Images first, then All Documents second)
// - All other normal contacts => "image" (Normal Image only)
const isDesignDrop =
  normalizedQuery === "design drop" ||
  normalizedQuery === "designdrop" ||
  targetPhone === DESIGN_DROP_JID;

if (sendMode === "auto") {
  sendMode = isDesignDrop ? "both" : "image";
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

// Check if another designer is currently mid-drop in Design Drop group and wait for them to finish
function waitForDesignDropQuiet(maxWaitSec = 120) {
  if (!isDesignDrop || !fs.existsSync(messagesStorePath)) return;

  const startWait = Date.now();
  let loggedWait = false;

  while ((Date.now() - startWait) / 1000 < maxWaitSec) {
    try {
      const store = JSON.parse(fs.readFileSync(messagesStorePath, "utf-8"));
      const msgs = store.messages?.[DESIGN_DROP_JID] || [];
      if (msgs.length === 0) return;

      const lastMsg = msgs[msgs.length - 1];
      if (lastMsg.fromMe) return; // Last message was ours

      const lastTimeMs = new Date(lastMsg.time).getTime();
      if (Number.isNaN(lastTimeMs)) return;

      const ageSec = (Date.now() - lastTimeMs) / 1000;
      const isMidUploadMedia = (lastMsg.text || "").trim() === "";

      // In Design Drop, designers send images (text=""), then docs (text=""), then a closing @tag message (text!=="").
      // - If the last message is media without a tag (text==="") within the last 90s, the designer is still uploading!
      // - If any message was sent within the last 15s, wait briefly to ensure they are done.
      const someoneIsSending = (isMidUploadMedia && ageSec < 90) || ageSec < 15;

      if (!someoneIsSending) {
        if (loggedWait) {
          console.log(`[WhatsApp] ${lastMsg.sender || "Designer"} finished sending (${Math.round(ageSec)}s ago). Proceeding with your upload...`);
        }
        return;
      }

      if (!loggedWait) {
        console.log(`[WhatsApp] Another designer (${lastMsg.sender || "Unknown"}) is currently sending work in Design Drop (${Math.round(ageSec)}s ago). Waiting for them to finish before sending yours...`);
        loggedWait = true;
      }
      sleep(5000);
    } catch (e) {
      return;
    }
  }
}

// 2. Export Artboards from Illustrator
console.log(`[Illustrator] Exporting open document artboards (${artboards}) at ${ppi} PPI (${format.toUpperCase()})...`);

const exportScriptPath = path.join(__dirname, "export_artboards.js");
let exportResult;
try {
  const exportArgs = [
    exportScriptPath,
    "--format", format,
    "--ppi", String(ppi),
    "--artboards", artboards
  ];
  if (destFolder) exportArgs.push("--dest", destFolder);

  const raw = execFileSync("node", exportArgs, { encoding: "utf-8" });
  exportResult = JSON.parse(raw);
} catch (err) {
  console.error(JSON.stringify({ error: "Export failed: " + err.message }));
  process.exit(1);
}

if (!exportResult.success || !exportResult.files || exportResult.files.length === 0) {
  console.error(JSON.stringify({ error: "No files exported", details: exportResult }));
  process.exit(1);
}

console.log(`[Illustrator] Successfully exported ${exportResult.files.length} artboard(s) to: ${exportResult.outputFolder}`);

for (const f of exportResult.files) {
  if (!fs.existsSync(f)) {
    console.error(JSON.stringify({ error: `Exported file not found on disk: ${f}`, details: exportResult }));
    process.exit(1);
  }
}

// Wait if someone is currently sending messages in Design Drop
if (isDesignDrop) {
  waitForDesignDropQuiet();
}

function ensureDaemonReadySync() {
  try {
    const res = execFileSync("curl", ["-s", "-m", "1", "http://127.0.0.1:19876/status"], { encoding: "utf-8" });
    const parsed = JSON.parse(res);
    if (parsed.connected) return true;
  } catch (e) {}

  // Spawn standalone daemon in background if port 19876 is inactive
  try {
    const serverScript = "/Users/admin/.gemini/config/plugins/whatsapp/server.js";
    const bg = spawn("node", [serverScript, "--daemon"], {
      detached: true,
      stdio: "ignore",
      env: { ...process.env, STANDALONE_DAEMON: "1" }
    });
    bg.unref();

    for (let i = 0; i < 20; i++) {
      sleep(500);
      try {
        const res = execFileSync("curl", ["-s", "-m", "1", "http://127.0.0.1:19876/status"], { encoding: "utf-8" });
        const parsed = JSON.parse(res);
        if (parsed.connected) {
          return true;
        }
      } catch (err) {}
    }
  } catch (e) {}
  return false;
}

ensureDaemonReadySync();

// 3. Dispatch files to WhatsApp
const deliveryDesc =
  sendMode === "both"
    ? "All Normal Images first, then All Documents second"
    : sendMode;
console.log(`[WhatsApp] Dispatching ${exportResult.files.length} file(s) to ${toArg} (${targetPhone}) [Format: ${format.toUpperCase()} | Delivery: ${deliveryDesc}${tagJid ? ` | Tag: ${tagArg} (${tagJid})` : ""}]...`);

const sentList = [];
const total = exportResult.files.length;

function runSendWithRetry(sendArgs, label) {
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const rawOut = execFileSync("node", sendArgs, {
        cwd: "/Users/admin/.gemini/config/plugins/whatsapp",
        encoding: "utf-8",
        timeout: 120000
      });
      return JSON.parse(rawOut);
    } catch (err) {
      if (attempt < maxAttempts) {
        console.warn(`[WhatsApp] Attempt ${attempt} failed for ${label}. Retrying in 3s...`);
        sleep(3000);
      } else {
        console.error(`[WhatsApp] Failed to send ${label} after ${maxAttempts} attempts: ${err.message}`);
        return null;
      }
    }
  }
  return null;
}

if (sendMode === "both") {
  // Pass 1: Send ALL Normal Images first (groups cleanly in WhatsApp)
  console.log(`[WhatsApp] Pass 1/2: Sending all ${total} file(s) as Normal Images...`);
  for (let i = 0; i < total; i++) {
    const filePath = exportResult.files[i];
    const fileName = path.basename(filePath);
    if (i > 0) sleep(400);

    const parsed = runSendWithRetry(
      [sendScriptPath, targetPhone, "", "--file", filePath],
      `${fileName} (image)`
    );
    sentList.push({
      file: fileName,
      messageId: parsed?.messageId || null,
      docMessageId: null,
      modes: parsed ? ["image"] : []
    });
    if (parsed) {
      console.log(`[WhatsApp] [Images ${i + 1}/${total}] Sent ${fileName} (image)`);
    }
  }

  // Pass 2: Send ALL Documents second
  console.log(`[WhatsApp] Pass 2/2: Sending all ${total} file(s) as Documents...`);
  for (let i = 0; i < total; i++) {
    const filePath = exportResult.files[i];
    const fileName = path.basename(filePath);
    sleep(400);

    const parsed = runSendWithRetry(
      [sendScriptPath, targetPhone, "", "--file", filePath, "--doc"],
      `${fileName} (document)`
    );
    if (parsed) {
      sentList[i].docMessageId = parsed.messageId;
      sentList[i].modes.push("document");
      console.log(`[WhatsApp] [Docs ${i + 1}/${total}] Sent ${fileName} (document)`);
    }
  }
} else {
  // Single pass: either "image" (default for normal contacts) or "doc"
  for (let i = 0; i < total; i++) {
    const filePath = exportResult.files[i];
    const fileName = path.basename(filePath);
    if (i > 0) sleep(250);

    const sendArgs = [sendScriptPath, targetPhone, "", "--file", filePath];
    if (sendMode === "doc") {
      sendArgs.push("--doc");
    }

    const parsed = runSendWithRetry(sendArgs, `${fileName} (${sendMode})`);
    if (parsed) {
      sentList.push({
        file: fileName,
        messageId: parsed.messageId,
        docMessageId: sendMode === "doc" ? parsed.messageId : null,
        modes: parsed.modes || [sendMode]
      });
      console.log(`[WhatsApp] (${i + 1}/${total}) Sent ${fileName} (${(parsed.modes || [sendMode]).join(" & ")})`);
    }
  }
}

// 4. Send closing @mention tag message if --tag was specified
let tagMessageId = null;
if (tagJid) {
  sleep(250);
  const mentionUserPart = tagJid.split("@")[0];
  const tagText = `@${mentionUserPart}`;
  const tagRes = runSendWithRetry(
    [sendScriptPath, targetPhone, tagText, "--mention", tagJid],
    `tag ${tagText}`
  );
  if (tagRes) {
    tagMessageId = tagRes.messageId;
    console.log(`[WhatsApp] Sent closing tag ${tagText} for ${tagArg}`);
  }
}

console.log(JSON.stringify({
  success: true,
  recipient: toArg,
  phone: targetPhone,
  document: exportResult.document,
  outputFolder: exportResult.outputFolder,
  totalArtboards: exportResult.totalArtboards,
  format,
  sendMode,
  tagged: tagArg ? { name: tagArg, jid: tagJid, messageId: tagMessageId } : null,
  sentCount: sentList.length,
  sentDetails: sentList
}, null, 2));
