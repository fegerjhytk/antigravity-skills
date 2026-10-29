---
name: whatsapp
description: Unified WhatsApp master skill for sending messages/media, exporting Illustrator CC artwork, and ingesting Design Drop files. Defaults to Vandana Kesan (primary 9958544123, secondary 9891358426) for quick messages, exports 300 PPI artboards to contacts or Design Drop, and organizes incoming drops.
---

# Unified WhatsApp Master Skill

This skill is the single, all-in-one controller for personal and professional WhatsApp workflows in Antigravity. It unifies fast personal messaging, Adobe Illustrator export pipelines, automated Design Drop file ingestion, and core Baileys MCP socket controls.

---

## Pillar 1: Quick Messaging & Media Dispatch (Zero-Friction)

### Ultra-Short Shortcuts
- **In Chat with Assistant**:
  - `msg <text>` $\rightarrow$ Immediately sends `<text>` to **Vandana Kesan** (`9958544123`).
  - `msg2 <text>` $\rightarrow$ Immediately sends `<text>` to **Vandana Kesan Secondary** (`9891358426`).
  - `msg <contact|phone> <text>` $\rightarrow$ Sends to specific recipient (e.g. `msg deep hello` or `msg 9876543210 hello`).
  - `send` or `whatsapp this` $\rightarrow$ When an image/document is uploaded, dispatches immediately to Vandana Kesan.

- **Global Terminal / Shell Command (`wa`)**:
  - `wa "Hello"` $\rightarrow$ Sends to Vandana Kesan (`9958544123`).
  - `wa 2 "Hello"` $\rightarrow$ Sends to Secondary backup (`9891358426`).
  - `wa deep "Hello"` $\rightarrow$ Sends to Deepanshu.
  - `wa 9876543210 "Hello"` $\rightarrow$ Sends to any 10-digit number.
  - `wa "image.jpg" "Caption"` $\rightarrow$ Sends image with caption to Vandana Kesan.

### Smart Defaults & Recipient Routing
1. **Default Recipient is Always Vandana Kesan / Vandana Creation**:
   - Unless the user explicitly names a different person, group, or phone number, **all messages and media are sent to Vandana Kesan**:
     - **Primary Number**: `9958544123` (`919958544123@s.whatsapp.net` / `21178584461378@lid`)
     - **Secondary / Backup Number**: `9891358426` (`919891358426@s.whatsapp.net` / `47090843557991@lid`)
   - Aliases recognized: `"vandana"`, `"vandana kesan"`, `"vanna kayson"`, `"vandana creation"`, `"vandanacreation"`.
2. **Custom Recipients**:
   - If the user specifies any other contact, alias, group, or phone number (e.g. *"send to Deep"*, *"send to Rahul"*, *"send to 9876543210"*), route directly to that recipient.
   - Any 10-digit Indian number is automatically prefixed with country code `91` $\rightarrow$ `91XXXXXXXXXX@s.whatsapp.net`.
3. **Zero-Friction Rule**:
   - When the user uploads an image, PDF, or text and says *"send this"*, *"send to Vandana"*, or *"whatsapp this"*, **immediately dispatch**. Never pause to ask repetitive confirmation questions.
4. **Auto-Fallback**:
   - If sending to the primary number fails, `quick_send.js` automatically retries the secondary backup number (`919891358426`).

### Quick Send CLI Commands
```bash
# 1. Send an image/document to default recipient (Vandana Kesan - 9958544123):
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/quick_send.js "C:/path/to/image.jpg"

# 2. Send with a caption:
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/quick_send.js "C:/path/to/image.jpg" --caption "Updated BEE Label"

# 3. Send text or media to a custom person or phone number:
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/quick_send.js "C:/path/to/file.pdf" --to 9891358426
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/quick_send.js "Hello from team" --to "deep"

# 4. Explicitly route to secondary backup number:
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/quick_send.js "C:/path/to/file.pdf" --secondary

# 5. Send uncompressed document format:
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/quick_send.js "C:/path/to/design.jpg" --as-doc
```

---

## Pillar 2: Adobe Illustrator Artboard Export & Dispatch

Exports artboards from open Adobe Illustrator CC documents at **300 PPI** and dispatches them via WhatsApp.

### Upload Format Rules
- **Normal Contacts (Default)**: Sends **only Normal Image (`image`)** (inline photo preview).
- **Design Drop Group (`design drop` / `120363285849553764@g.us`)**: Sends in **both formats (`both`)**:
  - **Pass 1**: Send all normal images first (compact photo album grid).
  - **Pass 2**: Send all uncompressed document files second (300 PPI print quality).
- **Coordinator Shorthands (`a`, `m`, `s`, `ak`)**:
  - Passing a coordinator's name or initial (`a` for Anjali, `m` for Mahir, `s` for Sonal, `ak` for Akshay) automatically sends to **Design Drop** and tags that coordinator at the end.
- **Artboard Filtering**: Supports specific artboards (e.g. `2,4` or `1-3`) and automatically skips `_draft` artboards.

### Illustrator Export CLI Commands
```bash
# Export and send to Design Drop + Tag Coordinator:
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/run_export_and_send.js a         # Design Drop + Tag @Anjali
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/run_export_and_send.js m         # Design Drop + Tag @Mahir
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/run_export_and_send.js a 2,4     # Artboards 2 & 4 -> Design Drop + Tag @Anjali

# Export and send to normal contact:
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/run_export_and_send.js vandana   # Exports & sends image to Vandana
```

---

## Pillar 3: Design Drop Automated Ingestion & Organization

Automates downloading, filtering, company classification, and revision deduplication for files dropped into the **Design Drop** WhatsApp group (`120363285849553764@g.us`).

### Core Ingestion Rules
1. **Target Directory**: `C:\Users\DEEP\Desktop\DesignDrop\[Company_Name]\` (Strictly flat, no nested subfolders).
2. **Strict Exclusions**: Excludes compressed normal previews, `.ai`, `.psd`, `.mov`, and font files.
3. **Downloads Allowed**: Document-format images, `.mp4` promo videos, and `.pdf` manuals/warranty cards.
4. **Figma & Google Drive Ingestion**: Resolves Drive links (skips duplicates) and converts Figma/Web links to PDF.
5. **Revision Purging**: When a revised version (e.g. `v2`, `final`) arrives, the older revision is automatically deleted.

### Design Drop Downloader CLI Commands
```bash
# Sync recent files and links from Design Drop:
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/run_designdrop_download.js

# Sync drops from today only:
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/run_designdrop_download.js --today

# Real-time background watcher:
node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/run_designdrop_download.js --watch
```

---

## Pillar 4: Core Socket & Native MCP Tools

The WhatsApp plugin runs an HTTP IPC daemon on `http://127.0.0.1:19876` backed by Baileys multi-device.

### Available MCP Tools
- `whatsapp_status`: Check connection state and auth health.
- `whatsapp_send_message`: Native MCP message & media sender.
- `whatsapp_list_recent_chats`: Retrieve recent active conversation previews.
- `whatsapp_get_chat_history`: Fetch message logs for a specific chat JID.
- `whatsapp_download_media`: Download media attachments from chats to disk.

### Health & Pairing Reference
- Daemon Status: `http://127.0.0.1:19876/status`
- Web Pairing QR: `http://127.0.0.1:19876/qr`
