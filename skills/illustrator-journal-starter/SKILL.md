---
name: illustrator-journal-starter
description: Sets up an unflattened, professional Design Starting Point (journal canvas) in Adobe Illustrator from a user brief via headless ExtendScript. Enforces strict verbatim copy preservation, zero image editing by the agent, zero silent borrowing of styling from other files, interactive parameter negotiation via ask_question, heading-only .ai naming, artboard-clipping of full-bleed images, in-place updates without clearing canvas, keeping documents open in memory without reopen cycles, non-destructive branching to a new artboard when user live edits diverge, Area Type Options Auto-Size applied to all paragraph text frames, always-ticked hyphenation for paragraph text, mandatory per-slide reference placement outside each matching artboard whenever a reference link is provided, and a two-tier Main Font vs. Sub-Font hierarchy with consistent sizes across all pages.
version: 1.3.2
triggers:
  - "startup illustrator skill"
  - "design starting point"
  - "illustrator journal starter"
  - "setup brief in illustrator"
  - "start carousel from brief"
  - "build journal canvas"
---

# Illustrator Journal Starter Skill

## 1. Skill Philosophy & Non-Negotiable Invariants
This skill automates the creation and in-place maintenance of clean, unflattened Adobe Illustrator master documents from multi-slide briefs.

Read the mandatory design invariants before executing:
[invariants.md](./references/invariants.md)

### Strict Invariants Summary:
1. **Never Edit or Alter User Content**: Slide text must appear **100% verbatim**. Never shorten, rewrite, or hallucinate words.
2. **Never Generate Vector Icons, Logos, or Decorative Shapes**: **STRICTLY ZERO VECTORS**. Never attempt to draw vector icons (pins, clocks, calendars, buildings), logos, monograms, badges, wireframes, or decorative card shapes. The agent's only job is placing verbatim text on the artboard and placing imagery.
3. **Per-Slide Reference Placement Outside Artboards (ALWAYS According to Slide)**:
   > [!IMPORTANT]
   > **MANDATORY INVARIANT**: If a reference link or image set is provided (e.g., an Instagram carousel, web URL, or multiple reference images), you **HAVE TO PLACE IT OUTSIDE OF THE ARTBOARD ACCORDING TO SLIDE ALWAYS**.
   - **Slide-by-Slide 1:1 Mapping**:
     - Slide 1 reference -> Placed outside Artboard 1 (`Slide_01_ReferenceOutside`, aligned directly above the artboard: `left = abLeft`, `top = abTop + refH + 80`, scaled to match artboard width `W`).
     - Slide 2 reference -> Placed outside Artboard 2 (`Slide_02_ReferenceOutside`, aligned directly above Artboard 2).
     - Slide 3 reference -> Placed outside Artboard 3 (`Slide_03_ReferenceOutside`, aligned directly above Artboard 3).
     - Slide `N` reference -> Placed outside Artboard `N` (`Slide_N_ReferenceOutside`, aligned directly above Artboard `N`).
   - **Never place only Slide 1** when a multi-slide carousel reference is given.
   - Every single slide must have its matching reference design placed right outside its artboard so the user can visually cross-check and verify content slide-by-slide.
4. **Continuous Paragraph Text with Area Type Options Auto-Size & Hyphenate Enabled**:
   - **Text data near each other are part of each other**: Never break lines or artificially split cohesive text into two or three fragmented parts (no arbitrary SubText / MainHighlight splitting, and no separate point text frames for every individual line).
   - **Enter text continuously as a paragraph**: Related sentences, addresses, event specs, or bullet points must be entered as a single continuous paragraph text frame (using natural line breaks `\n` within the same frame). This keeps the typography cohesive, visually unified, and directly editable as a single paragraph.
   - **Area Type Options Auto-Size Applied**: Every paragraph text frame must have **Auto Size** applied (`Type > Area Type Options... > [✔] Auto Size`). Its bounding height automatically calculates from the rendered lines and leading (`Math.ceil((lineCount * leading) + (fontSize * 0.5))`), eliminating overset text and redundant empty space. Additionally, Illustrator's native Auto-Size Type action (`adobe_SLOAreaTextDialog` key `1952539754` value 1) is executed on the frame so live typing or editing inside Illustrator automatically adjusts the frame height in real time.
   - **Always Tick / Open Hyphenate**: Every paragraph text frame must always have **Hyphenate** enabled (`tf.textRange.paragraphAttributes.hyphenation = true`) so words cleanly hyphenate across line breaks according to standard paragraph typography.
5. **All Text Placed on Artboard as Design**: Extract all verbatim text from the reference/brief and place it on the artboard cleanly formatted into editable, unflattened text frames reflecting the visual hierarchy (headlines, paragraphs, highlights, metrics).
6. **Shortened Rapid Workflow (No Over-Understanding)**: Do not delay execution with lengthy multi-question negotiations when the user needs content extracted. Detect dimensions directly from the reference image via `sips`, default to clean modern typography (`Montserrat-Bold` + `Inter-Regular`), place the reference outside, lay out all text on the artboard, and finish in seconds.
7. **Keep File Open & Work Directly in Memory (Zero Closing & Zero Reopen Cycles)**:
   - **Never close the user's file**: Never run `doc.close()`, `app.quit()`, or any closing commands. Keep the target document open and active in memory throughout the entire execution.
   - **Never execute reopen cycles**: Do not close a file and reopen it from disk (`app.open()`) to refresh state. Work directly in the active open document window.
   - **Work in active document**: If a target or project document is already open in Illustrator, adopt it immediately and perform all updates in-place.
8. **Preserve User Live Edits & Create New Artboard on Divergence**:
   The user actively edits the Illustrator document during the design process.
   - **Never overwrite or revert changes the user has made.**
   - If there is a divergence between the user's manual design direction and the script/agent's path, **do not modify or wipe the user's edited artboard**; instead, **create a new artboard** (`doc.artboards.add(...)`) and perform the work on that new artboard.
9. **Brief Heading = File Name Only**: The brief's title/heading is used exclusively as the `.ai` master file name on Desktop, never placed onto Artboard 1.
10. **Clean Two-Layer Canvas Architecture**: Layer 1 (`Images`) at the bottom (for linked reference/background images) and Layer 2 (`Text`) at the top (clean, editable unflattened area & point text frames). Strictly zero synthetic vector shapes, icons, or badges.
11. **Direct Native Image Placement (`~/Downloads` — No `.PSD` Conversion)**: Download images directly into `~/Downloads` in their native format (`.jpg`, `.png`) and place them directly into Illustrator as linked files without converting to `.psd` or running image processing commands.
12. **High-Speed Execution with Finder Previews**: Sets `UserInteractionLevel.DONTDISPLAYALERTS`, uses `app.activeDocument = doc`, and saves with `pdfCompatible = true; compressed = true;` so macOS Finder QuickLook previews and icon thumbnails always render the actual design.
13. **Strict Zero-Drive & No JPEG Exports (Save .ai to Desktop & Keep Open)**:
    - **Never generate or export JPEG previews** (`~/Desktop/Output`). The user explicitly does NOT want JPEG outputs.
    - **Only save the master `.ai` file directly to Desktop** (`~/Desktop/<FileName>.ai`).
    - **Ensure the document is open and active in Adobe Illustrator** for immediate user editing.
    - Never upload, export, or write files to Google Drive (`~/Library/CloudStorage/GoogleDrive-...`) or any cloud/external drive.

---

## 2. Shortened Rapid Execution Workflow

When the user provides a reference design image or brief:
1. **Extract all verbatim copy**: Group into logical typographic blocks (Headline, Sub-details, Highlights, Key Data).
2. **Detect aspect ratio automatically**: Use `sips -g pixelWidth -g pixelHeight <image>` if an image is attached.
3. **Download / Place Reference Images Outside Artboards (Per Slide)**: Extract all slides from the reference link/set and place each reference image outside its matching artboard (aligned directly above: `[abLeft, abTop + refH + 80]`, matching artboard width `W`).
4. **Place all text on the artboard as continuous paragraphs with auto-sizing**: Keep related text data together as single continuous paragraph text frames (using natural line breaks `\n` within the same frame). Apply dynamic auto-sizing to every paragraph frame so its height snaps snugly to the content lines with native Auto-Size Type enabled. Never break lines or artificially split cohesive copy into 2-3 fragmented parts.
5. **Zero Vectors**: Never create synthetic icons, logos, or cards.
6. **Zero JPEG Exports**: Do not export or inspect JPEG previews.
7. **Save .ai to Desktop & Open**: Save master `.ai` directly to `~/Desktop` and ensure it is active and open in Adobe Illustrator.
8. **Execute immediately (< 3s)**: Run in a single pass without questioning delays.

---

## 3. Execution Workflow & High-Speed CLI Runner

Always write the brief to a temporary file using a single-quoted heredoc (`'EOF'`) so `$` characters (like `$18`) are never expanded by bash/zsh, then run `scripts/run_journal_setup.js` immediately in a single command (never inspect unrelated files or perform manual image edits):
```bash
cat << 'EOF' > /tmp/brief.txt
<paste verbatim brief here>
EOF
node ~/.gemini/config/skills/illustrator-journal-starter/scripts/run_journal_setup.js \
  --brief-file /tmp/brief.txt \
  [--font-main "PlayfairDisplay-Bold"] [--font-sub "Inter-Regular"]
```

### Step 1: Parallel Direct Download (Zero `.PSD` Conversion, Zero Image Edits)
- All URLs (Google Drive, Framer CMS, fine-art portfolios, direct CDNs) are resolved and fetched concurrently straight into `~/Downloads` as native `.jpg` / `.png` files.
- Never convert to `.psd` and never run any blur, upscale, or retouching scripts.
- Images are placed onto Artboards via ExtendScript as **Linked Items** (`pItem.file = imgFile`) without calling `.embed()`.

### Step 2: In-Place Execution (Preserving User Edits & Open Memory)
- If the document is already open, work directly in memory (`app.activeDocument = doc`) without closing or reopening.
- Update elements in-place by name (`<Slide_Name>_SubText`, `<Slide_Name>_MainHighlight`, `<Slide_Name>_Photo`).
- If the user has manually repositioned or changed an artboard, do not wipe it — create a new artboard directly below the original artboard (`rect[3] - GAP`, staying safely inside Illustrator's `±8192 pt` canvas limit) to keep the user's edits completely safe.
- Set `saveOpts.pdfCompatible = true; saveOpts.compressed = true;` to guarantee macOS Finder thumbnails and Spacebar QuickLook previews display the artwork cleanly.

### Step 3: Automated Overset Text Verification
- The runner inspects all text frames across all artboards:
  `visibleChars < totalChars ? OVERSET : ALL_TEXT_VISIBLE_OK`
- Ensures zero clipping or hidden copy before reporting completion.
