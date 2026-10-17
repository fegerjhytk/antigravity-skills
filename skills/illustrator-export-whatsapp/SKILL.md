---
name: illustrator-export-whatsapp
description: Export artboards from open Adobe Illustrator documents at 300 PPI and send them to WhatsApp contacts. Normally sends only the normal image (JPEG), and sends both normal image and document format only when sending to the Design Drop group (or when explicitly requested).
---

# Illustrator Artboard Export & WhatsApp Dispatch Skill

This skill automates exporting artboards from active Adobe Illustrator documents with high-resolution 300 PPI specifications derived from `Image Export.jsx`, and automatically dispatching them to any named contact or group via WhatsApp.

## Core Rules

1. **Upload Format Rules (Normal Image Default vs. Design Drop Group)**:
   - **Normal Contacts (Default)**: Send **only one format — Normal Image (`image`)** (inline photo preview in WhatsApp chat, without sending the uncompressed document file), unless the user explicitly asks for document format.
   - **Design Drop Group (`design drop` / `designdrop` / Coordinator Shorthands)**: When sending to the **Design Drop** group, ALWAYS send in **both formats (`both`)**:
     - **Normal Image**: Inline photo preview in WhatsApp chat.
     - **Doc Format**: Uncompressed document file in WhatsApp (`DocumentMessage`) preserving full 300 PPI print quality.
2. **Design Drop Upload Order (All Images First, Then All Documents Second)**:
   - When sending to **Design Drop** (`--send-mode both`), **never** alternate image and document one by one (which breaks WhatsApp's photo grid and takes too much vertical space).
   - **Pass 1**: Send **all normal images first** (`Artboard 1..N` as images) so WhatsApp groups them into a compact album.
   - **Pass 2**: Send **all document files second** (`Artboard 1..N` as documents).
3. **Design Drop Queue Check & Person Tagging (`--tag`)**:
   - **Check if another designer is currently sending**: Because 10–15 designers drop work in Design Drop at arbitrary times (sending images → documents → closing `@tag`), `run_export_and_send.js` checks the group's live message history before sending. If another designer is mid-drop (e.g., recently sent media without their closing `@tag` yet), it waits until they finish their batch before sending yours.
   - **Ultra-Short Coordinator Shorthands (`a`, `m`, `s`, `ak`)**: Passing a coordinator's name or initial (`a` / `anjali`, `m` / `mahir`, `s` / `sonal`, `ak` / `akshay`) **automatically** sends to **Design Drop** (`120363285849553764@g.us`) in **both formats** and **tags that coordinator** at the very end! (No need to type `"design drop"`).
4. **Smart Artboard Filtering & Multi-Artboard Selection**:
   - **Skip Empty & `_draft` Artboards Automatically**: When exporting `"all"`, any artboard that is completely empty or named `_...`, `draft`, `skip`, `rough`, or `test` is automatically skipped so scratch artboards are never accidentally sent to Design Drop.
   - **Multi-Artboard Revisions (`2,4` or `1-3` or `active`)**: Supports exporting specific artboards (e.g. `--artboards "2,4"` or `--artboards "1-3"` or inline like `/illustrator-export-whatsapp a 2,4`).
5. **Default Format is Always JPEG**:
   - Unless the user explicitly mentions a different format (such as `PNG`, `PDF`, etc.), **always use JPEG (`jpg`)** as the default format.
6. **Strict Zero-Drive Policy (Desktop Only — Never Touch Any Drive)**:
   - **NEVER** upload, save, export, or write files to Google Drive, `~/Library/CloudStorage`, iCloud Drive, Dropbox, OneDrive, or any external/shared drive in any way possible.
   - Ignore `ImageExport_settings.json` or any `doc.path` that points to a Drive folder.
   - All Illustrator `.ai` files and exported JPEG photos **must** be saved strictly to `~/Desktop` (`~/Desktop/Output`).
7. **Daemon IPC Dispatch & Anti-Stall Decryption Guarantee**:
   - All WhatsApp dispatches must route via the running WhatsApp daemon on `127.0.0.1:19876` (`run_export_and_send.js` -> `send.js`).
   - Never launch overlapping or independent socket instances to prevent Signal session collisions and ratchet corruption (`Bad MAC Error`).
   - Media (images and documents) are stored with binary protobuf serialization to prevent `Waiting for this message. This may take a while` or empty message states on phones and companion devices.
   - If decryption ever fails: verify daemon health via `curl http://127.0.0.1:19876/status` and ensure single-worker socket execution.

---

## Ultra-Short Command Syntax

```bash
# Send to Design Drop + Tag Coordinator (1-letter shorthand or name):
/illustrator-export-whatsapp a        # Design Drop + All Images -> All Docs + Tag @Anjali
/illustrator-export-whatsapp m        # Design Drop + All Images -> All Docs + Tag @Mahir
/illustrator-export-whatsapp s        # Design Drop + All Images -> All Docs + Tag @Sonal
/illustrator-export-whatsapp ak       # Design Drop + All Images -> All Docs + Tag @Akshay

# Send only specific revised artboards (e.g. artboards 2 and 4) to Design Drop + Tag:
/illustrator-export-whatsapp a 2,4    # Exports Artboards 2 & 4 -> Design Drop + Tag @Anjali
/illustrator-export-whatsapp m 1-3    # Exports Artboards 1 to 3 -> Design Drop + Tag @Mahir

# Send to a normal contact (sends Normal Image only):
/illustrator-export-whatsapp vandana
```

---

## Workflow Instructions

When the user invokes `/illustrator-export-whatsapp [Args]`:

### Step 1: Resolve Recipient Contact & Tag
- If the user passed a coordinator shorthand (`a`, `anjali`, `m`, `mahir`, `s`, `sonal`, `ak`, `akshay`), `run_export_and_send.js` automatically targets **Design Drop** (`120363285849553764@g.us`) and sets `--tag` to that coordinator.
- Check whether the contact/tag is known in `/Users/deep/.gemini/config/skills/illustrator-export-whatsapp/scripts/contacts.json` (or `messages.json`).
- **If unknown contact**: Ask the user for their WhatsApp phone number or ID and save it using:
  ```bash
  node /Users/deep/.gemini/config/skills/illustrator-export-whatsapp/scripts/add_contact.js "<name>" "<phone_or_lid>"
  ```

### Step 2: Run Export and Send
Run the unified automation script:

```bash
node /Users/deep/.gemini/config/skills/illustrator-export-whatsapp/scripts/run_export_and_send.js \
  --to "<shorthand_or_name_or_number>" \
  --format "<jpg|png|pdf>" \
  --artboards "<all|active|2,4|1-3>" \
  --ppi 300
```

#### Supported Flags:
- `--to <shorthand_or_name_or_phone>`: Coordinator shorthand (`a`, `m`, `s`, `ak`, or `"a 2,4"`), contact name, or phone number.
- `--format jpg|png|pdf`: Format (default: **`jpg`**; only use `png` or `pdf` if user explicitly mentions it).
- `--send-mode auto|image|both|doc`: Delivery mode (default: **`auto`** — sends **`image`** only for normal contacts, and **`both`** [all images first, then all documents second] for **Design Drop**).
- `--tag <name_or_jid>`: Optional person to `@mention` after all files are sent (auto-filled when using `a`, `m`, `s`, `ak`).
- `--dm`: Optional flag if you want to send a private DM to `anjali`/`mahir`/`sonal`/`akshay` instead of posting to Design Drop.
- `--artboards all|active|<list_or_range>`: Exports all non-empty/non-draft artboards (default: `all`), `active`, or specific artboards like `2,4` or `1-3`.
- `--ppi 300`: Resolution in PPI (default: `300`).

### Step 3: Confirm to User (Strict 1-Line Response)
Keep the final response to **one single short line** — do **not** output headings, Pass 1/Pass 2 breakdowns, or per-file bullet lists:
- **Design Drop format**:
  `✅ Sent <N> artboards (images + docs) to **Design Drop** (@<Tag>) · [Output Folder](file:///path/to/folder)`
- **Normal contact format**:
  `✅ Sent <N> artboards (images) to **<Recipient>** · [Output Folder](file:///path/to/folder)`
- *(If the command runs as a background task first, output only `Exporting & sending...` with no extra explanation.)*

