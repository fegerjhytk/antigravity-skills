#!/usr/bin/env node
/**
 * quick_send.js
 * Ultra-fast WhatsApp dispatch engine for the unified WhatsApp skill.
 * Default recipient: Vandana Kesan (9958544123, secondary: 9891358426)
 */

import fs from "node:fs";
import path from "node:path";
import { resolveRecipient, loadContacts } from "./contacts.js";

const IPC_URL = "http://127.0.0.1:19876";

function printHelp() {
  console.log(`
Usage:
  wa <file_or_text> [caption] [options]

Ultra-Short Shortcuts:
  wa "Hello"                     Send "Hello" to Vandana Kesan (9958544123)
  wa 2 "Hello"                   Send "Hello" to Secondary backup (9891358426)
  wa deep "Hello"                Send "Hello" to Deepanshu
  wa 9876543210 "Hello"          Send "Hello" to any 10-digit number
  wa "image.jpg" "New design"    Send image with caption to Vandana Kesan

Options:
  --to <name|phone|jid>   Recipient (Default: Vandana Kesan / 9958544123)
  --caption, -c <text>    Caption when sending media
  --secondary, -2         Use secondary backup number (9891358426)
  --as-doc                Send images as raw uncompressed documents
  --json                  Output raw JSON response
  --help, -h              Show this help
`);
}

async function checkDaemon() {
  try {
    const res = await fetch(`${IPC_URL}/status`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return { connected: false, error: `HTTP ${res.status}` };
    return await res.json();
  } catch (err) {
    return { connected: false, error: err.message };
  }
}

async function sendViaDaemon(payload) {
  const res = await fetch(`${IPC_URL}/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`IPC send error (${res.status}): ${errText}`);
  }
  return await res.json();
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    printHelp();
    process.exit(0);
  }

  let rawTarget = null;
  let caption = "";
  let useSecondary = false;
  let asDoc = false;
  let jsonMode = false;
  let positional = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--to") {
      rawTarget = args[++i];
    } else if (a === "--caption" || a === "-c") {
      caption = args[++i] || "";
    } else if (a === "--secondary" || a === "-2") {
      useSecondary = true;
    } else if (a === "--as-doc" || a === "--doc") {
      asDoc = true;
    } else if (a === "--json") {
      jsonMode = true;
    } else if (!a.startsWith("--")) {
      positional.push(a);
    }
  }

  // 1. Shorthand: wa 2 "message"
  if (positional.length > 1 && positional[0] === "2") {
    useSecondary = true;
    positional.shift();
  }

  let filePath = null;
  let messageText = "";

  const firstPos = positional[0] || "";
  const firstResolved = path.resolve(firstPos);
  const isFirstFile = fs.existsSync(firstResolved) && fs.statSync(firstResolved).isFile();

  if (isFirstFile) {
    filePath = firstResolved;
    messageText = caption || positional.slice(1).join(" ").trim();
  } else if (positional.length >= 2 && !rawTarget) {
    // Check if first arg is a known alias or phone number
    const contactsData = loadContacts();
    const cleanFirst = firstPos.toLowerCase().replace(/[^a-z0-9]/g, "");
    const isContactAlias =
      Boolean(contactsData.contacts?.[cleanFirst]) ||
      /^\d{10,15}$/.test(firstPos) ||
      cleanFirst === "deep" ||
      cleanFirst === "vandana";

    if (isContactAlias) {
      rawTarget = firstPos;
      const remaining = positional.slice(1);
      const secondResolved = path.resolve(remaining[0]);
      if (fs.existsSync(secondResolved) && fs.statSync(secondResolved).isFile()) {
        filePath = secondResolved;
        messageText = caption || remaining.slice(1).join(" ").trim();
      } else {
        messageText = remaining.join(" ").trim();
      }
    } else {
      messageText = positional.join(" ").trim();
    }
  } else {
    messageText = positional.join(" ").trim();
  }

  if (!filePath && !messageText) {
    console.error("Error: No message or file path specified.");
    process.exit(1);
  }

  const recipient = resolveRecipient(rawTarget);
  let targetJid = useSecondary && recipient.secondary ? recipient.secondary : recipient.primary;

  let daemonStatus = await checkDaemon();
  const waitStart = Date.now();
  while (!daemonStatus.connected && Date.now() - waitStart < 8000) {
    await new Promise((r) => setTimeout(r, 600));
    daemonStatus = await checkDaemon();
  }
  if (!daemonStatus.connected) {
    const errRes = {
      status: "ERROR",
      error: `WhatsApp IPC daemon not connected: ${daemonStatus.error || daemonStatus.message || "Offline"}. Visit http://127.0.0.1:19876/qr to pair.`,
    };
    if (jsonMode) console.log(JSON.stringify(errRes));
    else console.error(`❌ ${errRes.error}`);
    process.exit(1);
  }

  const payload = {
    to: targetJid,
    message: messageText,
    filePath,
    asDoc,
  };

  try {
    let result = await sendViaDaemon(payload);

    const output = {
      status: "SENT",
      recipient: recipient.name,
      to: targetJid,
      isDefaultRecipient: recipient.isDefault,
      messageId: result.messageId || result.docMessageId,
      media: filePath,
      caption: messageText || null,
      timestamp: new Date().toISOString(),
      latencyMs: result.latencyMs,
    };

    if (jsonMode) {
      console.log(JSON.stringify(output, null, 2));
    } else {
      console.log(`\n✅ Message delivered successfully!`);
      console.log(`   • Recipient: ${recipient.name} (${targetJid})`);
      if (filePath) console.log(`   • File: ${path.basename(filePath)}`);
      if (messageText) console.log(`   • Content: "${messageText}"`);
      console.log(`   • Message ID: ${output.messageId}\n`);
    }
  } catch (err) {
    if (!useSecondary && recipient.secondary && recipient.secondary !== targetJid) {
      console.warn(`⚠️ Primary target ${targetJid} failed, attempting secondary ${recipient.secondary}...`);
      try {
        payload.to = recipient.secondary;
        let result = await sendViaDaemon(payload);
        const output = {
          status: "SENT",
          recipient: recipient.name,
          to: recipient.secondary,
          note: "Delivered via secondary backup number",
          messageId: result.messageId || result.docMessageId,
          media: filePath,
          caption: messageText || null,
          timestamp: new Date().toISOString(),
        };
        if (jsonMode) console.log(JSON.stringify(output, null, 2));
        else {
          console.log(`\n✅ Delivered to secondary backup!`);
          console.log(`   • Recipient: ${recipient.name} (${recipient.secondary})`);
          if (filePath) console.log(`   • File: ${path.basename(filePath)}`);
        }
        return;
      } catch (err2) {
        console.error(`❌ Secondary delivery also failed: ${err2.message}`);
      }
    }

    if (jsonMode) {
      console.log(JSON.stringify({ status: "ERROR", error: err.message, target: targetJid }));
    } else {
      console.error(`❌ Delivery failed: ${err.message}`);
    }
    process.exit(1);
  }
}

main().catch((e) => {
  console.error("Fatal error:", e.message);
  process.exit(1);
});
