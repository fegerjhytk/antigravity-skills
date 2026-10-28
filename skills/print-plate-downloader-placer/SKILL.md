---
name: print-plate-downloader-placer
description: >
  Prepress CTP plate proof lifecycle manager. Automates downloading proofs from Gmail in Chrome
  date-wise (incremental watermark-based sync for vandanacreationoffsetprnt@gmail.com), extracting
  internal RIP timestamps, renaming files chronologically, indexing CorelDraw (.cdr) and Illustrator (.ai)
  artwork on production drives, fuzzy matching proofs to artwork, organizing files, and opening all target
  folders in a single tabbed File Explorer window.
---

# Print Plate Downloader & Placer (`print-plate-downloader-placer`)

An end-to-end prepress automation skill that manages Computer-to-Plate (CTP) plate proof PDFs from vendor delivery to final production drive organization beside source CorelDraw (`.cdr`) and Adobe Illustrator (`.ai`) artwork.

Includes **account-scoped incremental sync** so that proofs downloaded up to the current date are never re-downloaded, resuming automatically from the next day forward for `vandanacreationoffsetprnt@gmail.com`.

---

## When to Activate This Skill

Activate this skill whenever the user:
- Asks to download CTP plate proofs, printing proofs, or prepress proofs from Gmail in Google Chrome.
- Mentions Krishna Graphics, Vandana Creation, or Pharma plate proof PDFs.
- Wants incremental / date-wise download starting from where the last completed batch left off.
- Specifies Gmail ID `vandanacreationoffsetprnt@gmail.com` for plate proof sync.
- Wants plate proof PDFs matched to CorelDraw (`.cdr`) or Illustrator (`.ai`) artwork on `E:\Work`.
- Wants proofs renamed with internal creation dates/timestamps so that newer revisions sort after older ones.
- Wants plate proofs placed directly beside original artwork or inside `Pharma Files` subfolders.
- Requests opening target project folders in Windows 11 File Explorer tabs for visual verification.
- Asks to audit, verify, or check for missing/unplaced plate proof PDFs.

---

## Architecture & Incremental Sync Lifecycle

```mermaid
flowchart TD
    A["Phase 1: Incremental Gmail Ingestion<br/>(Scope: vandanacreationoffsetprnt@gmail.com)<br/>Auto-filter: after:YYYY/MM/DD (Starts next day)"] --> B["Phase 2: Deduplication & Integrity Check<br/>(SHA-256 hash match & 0-byte check)"]
    B --> C["Phase 3: RIP Timestamp Extraction<br/>(Rename: [YYYY-MM-DD_HH.mm] Name.pdf)"]
    C --> D["Phase 4: Artwork Deep Indexing<br/>(Scan E:\Work for .cdr & .ai files)"]
    D --> E["Phase 5: Fuzzy Match & Placement<br/>(Direct beside .cdr or Pharma Files)"]
    E --> F["Phase 6: Update Account Watermark<br/>(Update account_sync_state.json upon completion)"]
    F --> G["Phase 7: Single-Window Tabbed Review<br/>(Windows 11 File Explorer via COM)"]
    G --> H["Phase 8: Zero-Loss Audit & Report<br/>(CSV / JSON reconciliation)"]
```

---

## Account-Specific Incremental Sync System

### Target Accounts
- **Receiver Account (Active Gmail Session)**: `vandanacreationoffsetprnt@gmail.com`
- **Sender Accounts (Krishna Graphics CTP Vendors)**:
  1. `krishnagraphic1982@gmail.com` (Krishna Graphics Main / Krishan Singh)
  2. `aonectp2025@gmail.com` (A One CTP / Krishna Graphics Prepress)

The skill tracks watermark state **specifically** for `vandanacreationoffsetprnt@gmail.com` inside `account_sync_state.json`.

```json
{
  "accounts": {
    "vandanacreationoffsetprnt@gmail.com": {
      "last_download_date": "2026-10-25",
      "last_completed_timestamp": "2026-10-25 12:26:00",
      "downloaded_files_count": 78,
      "last_run_status": "completed",
      "history": [ ... ],
      "downloaded_hashes": [ ... ]
    }
  }
}
```

### Next-Day Resumption Rule (`after:YYYY/MM/DD`)
- When the last successful run completed on `2026-10-25`, the next execution queries Gmail with:
  ```
  after:2026/10/25 has:attachment filename:pdf (from:krishnagraphic1982@gmail.com OR from:aonectp2025@gmail.com OR "Krishna Graphics" OR "Vandana Creation" OR "Pharma")
  ```
- In Gmail search syntax, `after:YYYY/MM/DD` matches messages strictly after midnight of that date, guaranteeing that downloads start **from the next day onwards** without re-downloading previously processed PDFs.

### Update-on-Completion Guarantee
- The sync date watermark is **only** updated after the download and verification/placement pipeline completes successfully.
- If a download or placement is interrupted, the watermark remains at the previous safe checkpoint so no proofs are missed.
- SHA-256 hashes of all verified proofs are retained to safeguard against duplicate downloads on date boundaries.

---

## Execution Runbook

### Phase 1: Date-Filtered Gmail Attachment Ingestion
1. **Check Sync Status**:
   ```bash
   python scripts/proof_manager.py sync-status
   ```
2. **Execute Ingestion (Dry-run or Live)**:
   ```bash
   # Dry-run to preview query with after:YYYY/MM/DD operator
   python scripts/proof_manager.py download --dry-run

   # Live download into staging
   python scripts/proof_manager.py download
   ```
3. **Verify Staging Downloads**:
   ```bash
   python scripts/gmail_downloader.py --verify-only
   ```

### Phase 2: RIP Timestamp Extraction & Standardized Renaming
1. Inspect the internal PDF creation dictionary (`/CreationDate` or `/ModDate`) using `pypdf`.
2. Extract the RIP timestamp down to the minute: `YYYY-MM-DD_HH.mm`.
3. Standardize the filename:
   ```
   [YYYY-MM-DD_HH.mm] <Original_Name>.pdf
   ```
4. **Why this is critical**: When multiple revisions of the same job arrive (e.g. initial proof vs. revised proof), chronological sorting ensures the latest approved proof naturally sorts last.
5. Command:
   ```bash
   python scripts/proof_manager.py timestamp-rename
   ```

### Phase 3: CorelDraw & Illustrator Indexing
1. Scan the production drive (`E:\Work`) for all `.cdr` and `.ai` artwork files.
2. Index Job IDs, plate dimensions, client brand folders, and full paths into `artwork_index.json`.
3. Command:
   ```bash
   python scripts/proof_manager.py index-artwork
   ```

### Phase 4: Fuzzy Matching & Placement Planning
1. Match each proof PDF using multi-factor heuristics:
   - **Tier 1 (Brand Alias Rules)**: Consult `brand_mappings.json` (see table below).
   - **Tier 2 (Job ID Match)**: Match 4–5 digit job numbers (e.g. `14252`, `34283`, `3758`) against artwork filenames and parent directories.
   - **Tier 3 (Token & Dimension Overlap)**: Match product keywords (`Manual`, `Warranty Card`, `Carton Sticker`, `745X605`, `664X530`).
   - **Fiscal Year Recency Rule**: Always prioritize the current/new session folder (e.g. `2026-27`) over older historical folders (e.g. `2025-26`). If source artwork exists in both `2025-26` and `2026-27`, files must never be placed in the older folder.
2. Generate `placement_plan.json`:
   ```bash
   python scripts/proof_manager.py match
   ```

### Phase 5: Placement, Organization & Watermark Advance
1. **Placement Modes**:
   - **Direct Mode (Default)**: Moves the PDF directly into the project directory beside the source `.cdr` file:
     ```bash
     python scripts/proof_manager.py organize --mode direct
     ```
   - **Subfolder Mode**: Moves the PDF into a dedicated subfolder (`Pharma Files`) inside the project directory:
     ```bash
     python scripts/proof_manager.py organize --mode subfolder --subfolder "Pharma Files"
     ```
2. **Automatic Watermark Advance**:
   Upon placing files, `proof_manager.py organize` automatically updates `account_sync_state.json` with today's date and the current timestamp for `vandanacreationoffsetprnt@gmail.com`.
3. Clean up empty staging folders on Desktop automatically.

### Phase 6: Single-Window Tabbed Review in Windows 11 File Explorer
1. Instead of opening 40 separate desktop windows, launch a **single File Explorer window with tabs**:
   - Opens the first directory.
   - Uses PowerShell and Windows Shell COM automation (`Shell.Application` + `WScript.Shell`) to send `Ctrl + T` and navigate subsequent folders as tabs in the same window.
2. Command:
   ```bash
   python scripts/proof_manager.py open-tabs
   ```
3. **Navigation shortcuts for user**:
   - `Ctrl + Tab`: Cycle to next tab.
   - `Ctrl + Shift + Tab`: Cycle to previous tab.
   - `Ctrl + W`: Close current tab.

### Phase 7: Audit & Reconciliation
1. Compare staging manifest against production drive locations.
2. Ensure 100% of downloaded proofs are accounted for on disk with zero missing files.
3. Command:
   ```bash
   python scripts/proof_manager.py audit
   ```

---

## Learned Brand & Routing Rules (`brand_mappings.json`)

| Proof Keyword / Brand | Production Target Directory (`E:\Work\...`) | Matched Artwork File |
| :--- | :--- | :--- |
| `Sunflyair`, `Grand Air`, `Rigga` | `Micra\2026-27\Air Sheetal Warranty Card & Celling fan` | `Air Sheetal Warranty Card_2026.cdr` |
| `Zunvolt` | `Vidrat Intl PL\Zunvolt_Iron Manual` | `Zunvolt_Iron Manual_new Size.cdr` |
| `fine Rod`, `IRON STRIPS`, `Electric Dry Iron` | `Vidrat Intl PL` | Matching CDR in `Vidrat Intl PL` |
| `Syntro`, `Oxen` | `Dhruv Rao Gurugram-Ref Adityaji` | `Warranty Card Syntro.cdr` |
| `Aviance` | `Techna\2026-27\Techna Brochure\7 items Brochure-4 Pages\600pcs-4items-8x8in` | `AVIANCE Plaquette...ai` |
| `Pink-Pharma` | `Youth Hostels` | Matching CDR in `Youth Hostels` |
| `Centrifix`, `Compact Carton-OK` | `CENTRIFIX Rajeev Verma` | `Compact Carton-OK...cdr` |
| `Levana Diary`, `Student_Diary` | `Levana Public School\2026-27\Student_Diary_2026-27` | `Levana Diary Inner page_2026.cdr` |
| `Final Levana Leaflet` | `Levana Public School\2025-26\Final Levana Leaflet 2025` | `Final Levana Leaflet 2025.cdr` |
| `ANP`, `COMMON-ANP` | `Levana Public School\2026-27` | `Levana offect Pharma_Repet page.cdr` |
| `Smokebrown` | `Micra\2025-26\Sticker` | `Smokebrown-choice-sparkle...cdr` |
| `Baltra`, `Feather Dlx` | `SAE Global_Zigma\2025-26\Baltra Warranty Manual 17 ver` | `15x20 Feather Dlx_User Manual...cdr` |
| `Sujata` | `SAE Global_Zigma\2025-26\Sujta Manual SRH 18-45-54-63` | `Sujata 45 Manual Pharma Zigma.cdr` |
| `Megamite`, `Turbonite`, `Hector-vellar` | `SAE Global_Zigma\2026-27\Ledure Fan Room Heater` | `500pcs Megamite Heater 800W...cdr`<br/>`Turbonite...Hector...cdr` |
| `Helios` | `SAE Global_Zigma\2026-27\Helios Plus Immersion Water Ledure` | `Warranty Card - Helios Plus...cdr` |
| `LLUSBCF02` | `SAE Global_Zigma\2026-27\LLUSBCF02 Manual Design  (3)` | `LLUSBCF02 Manual Design  (3).ai` |
| `Main Zigma Broucher` | `SAE Global_Zigma\2026-27\Zigma Branding\ZIGMA Broucher 4 Fold` | `ZIGMA Broucher 4 Fold.cdr` |
| `TRENDZ`, `Vijay` | `SAE Global_Zigma\Zigma\2026-27\TRENDZ Warrenty Card (Vijay)` | `All Pharma Warrenty Card 2024.cdr` |
| `Coolstar` | `SAE Global_Zigma\Zigma\2026-27` | `Coolstar-Zigma-Misto Warranty Cards...cdr` |
| `Exhaust Fan Common User Manual` | `SAE Global_Zigma\2026-27\Common All Manual.cdr\Exhaust Fan Common User Manual` | `Exhaust Fan_Common User Manual.cdr` |
| `Common manual _heater` | `SAE Global_Zigma\2026-27\Common All Manual.cdr\Common manual _heater` | `Common manual_Room Heater.cdr` |
| `Fan Common manual` | `SAE Global_Zigma\2026-27\Common All Manual.cdr\Fan Common manual` | `Pharma Common All Manual 20x30...cdr` |
| `Krone` | `KRONE_sefa\2025-26` | `Krone Bag_2025.cdr` |
| `Sefa` | `Sefa_KRONE\2025-26\Sefa Wall & Table Calendar_Folder` | `SEFA Table Calender 2.cdr` |
| `Seitz` | `Seitz Cleansol India Pvt. Ltd` | `SEITZ ID Card_ 4Pcs.cdr` |
| `Skytion` | `Skytion Enterprises` | `CPN2P50P01- Skytion.cdr` |
| `Anytime Fitness` | `ANYTIME FITNESS` | `NEW ANYTIME FITNESS Pharma pads...cdr` |
| `Pocket Folder`, `Leaflet` | `other work\Pocket Folder & Leaflet` | `Pocket Folder & Leaflet_Print file.cdr` |
| `Purshotam` | `other work\Purshotam Brochure` | `Curve FINNAL BROCHURE_2025_Print.cdr` |

---

## Troubleshooting & Best Practices

1. **Adobe Acrobat File Locks (`WinError 32`)**:
   - If a PDF cannot be renamed because Acrobat has a handle lock, close Acrobat gracefully:
     ```powershell
     Stop-Process -Name Acrobat -ErrorAction SilentlyContinue
     ```
2. **Review Duplicates**:
   - When Krishna Graphics sends identical copies of a proof for review, the skill detects identical SHA-256 hashes and suffixes the duplicate with `(Review Duplicate)` to prevent overwrite.
3. **Manual Watermark Reset or Override**:
   - If you ever need to re-download from a specific date:
     ```bash
     python scripts/proof_manager.py download --after 2026-10-20
     ```
   - Or view the current watermark:
     ```bash
     python scripts/proof_manager.py sync-status
     ```
4. **Windows Long Paths**:
   - Long paths are supported via Windows Registry `LongPathsEnabled = 1`. In Python, prefix `\\?\` is supported for paths $> 260$ characters.
