---
name: manual-maker
description: >
  Creates professional multi-page product instruction manuals in Adobe Illustrator
  from a product name + optional image. Asks a quick set of project questions,
  generates an ExtendScript (.jsx) build script, runs it in Illustrator,
  exports previews, and saves the final .ai + .pdf directly to the Desktop
  in a dated folder — no manual export step required.
---

# Manual Maker Skill

## Purpose
Build print-ready product instruction manuals (.ai + .pdf) in Adobe Illustrator
automatically from minimal input. Each manual is unique: page count, sections,
logo, color scheme, and typography are all gathered through a short interview.

---

## Phase 1 — Quick Project Interview

Ask the user **only these questions** at the start (one `ask_question` call with all):

| # | Question | Type |
|---|----------|------|
| 1 | **Product name** (e.g. "Electric Dry Iron") | text |
| 2 | **Brand name** (e.g. "Zigma Electricals") | text |
| 3 | **Number of pages** | number |
| 4 | **Page size** — width × height in inches (e.g. 4.1 × 5.5) | text |
| 5 | **Cover image** — provide a file path, or type "generate" to AI-generate | text |
| 6 | **Brand logo file path** — leave blank if none | text |
| 7 | **Color scheme** — "bw" for black & white, or describe brand colors | text |
| 8 | **Body font size in pt** (default: 7) | number |
| 9 | **Sections to include** (multi-select from standard list) | multi-select |
| 10 | **Website / contact** (e.g. www.zigmaelectricals.com) | text |

### Standard Sections (multi-select options for Q9)
- Front Cover (always included)
- Safety Instructions
- Important Instructions (For Household Use Only)
- Care & Cleaning
- Features List
- How to Use (Step-by-Step)
- Technical Specifications / Ratings
- Warranty Card
- Customer Support / Contact Info
- Back Cover (no logo by default)

> **Infer the rest**: If the user says "quick mode" or skips a question, apply
> the defaults listed in Phase 2 and proceed.

---

## Phase 2 — Default Values Reference

| Setting | Default |
|---------|---------|
| Page size | Ask each time — no hardcoded default |
| Safe area margin | **5–10% of the shorter artboard dimension** (compute: `Math.round(min(W,H) * 0.07)` pt) |
| Usable area | Artboard minus safe area on all 4 sides |
| Body font size | Ask each time |
| Leading | `body_font_size * 1.26` (rounded to 0.1 pt) |
| Color scheme | Black & white unless user specifies |
| Logo on back cover | **No logo** on last page by default |
| Logo on all other pages | Top-centre of each artboard |
| Artboard gap (between boards) | 30 pt |
| Layout alignment | **Top-aligned, centred horizontally** |
| Content scaling | **Uniform scale to fit usable area** (never upscale) |

### Safe Area Calculation
```
safeMargin = Math.round(Math.min(abW, abH) * 0.07)   // ~7% of shorter side
safeL = abLeft + safeMargin
safeT = abTop  - safeMargin
safeR = abLeft + abW - safeMargin
safeB = abTop  - abH + safeMargin
```

---

## Phase 3 — Cover Image Handling

After the interview, handle the cover image:

### Option A — User provides a file path
- Verify the file exists (`File.exists`)
- If it is a `.ai`, `.eps`, or `.pdf`: place as linked vector artwork
- If it is `.png`, `.jpg`, `.jpeg`, `.tiff`: use as raster image
- Apply auto-crop: measure tight bounds, then resize to fill usable width on cover

### Option B — User types "generate"
1. Use `generate_image` tool to create a **line-art / technical illustration**
   of the product in black and white, styled as a product manual doodle.
2. Prompt template:
   ```
   Black and white technical line-art illustration of a [PRODUCT NAME].
   Clean doodle / schematic style. White background, no shading, no text.
   Minimal margins. Suitable for a product instruction manual cover page.
   ```
3. Save the generated image to the workspace folder.
4. Use the saved path as the cover image.

---

## Phase 4 — Build the ExtendScript (.jsx)

Generate a complete ExtendScript file at:
```
/Users/designdrop/Documents/antigravity/<workspace>/build_<product_slug>_manual.jsx
```

### Script Structure

```jsx
(function() {
    app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;

    // ── CONFIG ────────────────────────────────────────────────────────────
    var PRODUCT   = "<Product Name>";
    var BRAND     = "<Brand Name>";
    var WEBSITE   = "<website>";
    var LOGO_PATH = "<logo path or empty string>";
    var IMG_PATH  = "<cover image path>";

    var abW = <width_pt>;    // artboard width in points
    var abH = <height_pt>;   // artboard height in points
    var GAP = 30;            // gap between artboards

    var SAFE = Math.round(Math.min(abW, abH) * 0.07);  // ~7%
    var BODY_SIZE = <body_font_pt>;
    var BODY_LEAD = Math.round(BODY_SIZE * 1.26 * 10) / 10;

    var BLACK = makeRGB(0,0,0);
    var WHITE = makeRGB(255,255,255);

    // ── HELPERS ───────────────────────────────────────────────────────────
    function makeRGB(r,g,b) { var c=new RGBColor(); c.red=r; c.green=g; c.blue=b; return c; }
    function drawRect(t,l,w,h,fill,stroke,sw) { ... }
    function addText(content,t,l,w,h,size,lead,align,color,bold) { ... }
    function placeLogo(doc, ab, safe) { ... }   // skip if no LOGO_PATH

    // ── CREATE DOCUMENT ───────────────────────────────────────────────────
    // Close existing if open, then create fresh document with N artboards

    // ── PAGE FUNCTIONS ────────────────────────────────────────────────────
    function buildPage1_Cover(ab) { ... }
    function buildPage2_<SectionName>(ab) { ... }
    // ... one function per page/section

    // ── RUN ───────────────────────────────────────────────────────────────
    buildPage1_Cover(doc.artboards[0]);
    // ... call each page builder

    // ── SAVE ──────────────────────────────────────────────────────────────
    // Save .ai to Desktop dated folder, export PDF to same folder
})();
```

### Save & Export Block (ALWAYS include this)

```jsx
    // ── SAVE TO DESKTOP ────────────────────────────────────────────────────
    var today   = new Date();
    var stamp   = today.getFullYear()
                  + pad2(today.getMonth()+1)
                  + pad2(today.getDate());
    var folder  = new Folder("/Users/designdrop/Desktop/" + stamp + "_" + productSlug + "_Manual");
    if (!folder.exists) folder.create();

    // Save .ai
    var aiFile  = new File(folder.fsName + "/" + productSlug + "_Manual.ai");
    var aiOpts  = new IllustratorSaveOptions();
    aiOpts.compatibility = Compatibility.ILLUSTRATOR17;
    aiOpts.flattenOutput = OutputFlattening.PRESERVEAPPEARANCE;
    doc.saveAs(aiFile, aiOpts);

    // Export .pdf
    var pdfFile = new File(folder.fsName + "/" + productSlug + "_Manual.pdf");
    var pdfOpts = new PDFSaveOptions();
    pdfOpts.generateThumbnails = true;
    pdfOpts.preserveEditability = true;
    doc.saveAs(pdfFile, pdfOpts);

    // Export per-page PNG previews
    for (var p = 0; p < doc.artboards.length; p++) {
        doc.artboards.setActiveArtboardIndex(p);
        var pngFile = new File(folder.fsName + "/preview_page_" + (p+1) + ".png");
        var pngOpts = new ExportOptionsPNG24();
        pngOpts.artBoardClipping  = true;
        pngOpts.horizontalScale   = 250;
        pngOpts.verticalScale     = 250;
        pngOpts.antiAliasing      = true;
        pngOpts.transparency      = false;
        doc.exportFile(pngFile, ExportType.PNG24, pngOpts);
    }
    // ──────────────────────────────────────────────────────────────────────
```

---

## Phase 5 — Content Fitting (Post-Build Adjustment)

After the script runs, verify all content fits. If anything overflows, run the
adjustment pass:

```
For each artboard:
  1. Measure bounding box of all items assigned to that artboard
     (assign by centre-X falling within artboard X range)
  2. Compute scale = min(safeW / contentW, safeH / contentH, 1.0)
  3. Scale each item uniformly around its top-left corner
  4. Reposition: centre horizontally, pin to top safe edge
  5. Re-verify no item exceeds artboard + safe margin
```

Use the ExtendScript approach from `adjust_content_to_new_artboards.jsx` as reference.

---

## Phase 6 — Review Gate

After running the script and exporting previews:

1. **Display all page previews** as a carousel to the user.
2. Ask: *"Happy with this? Or do you want changes before I finalise?"*
3. If the user requests changes:
   - Identify which elements to adjust (text, sizing, layout, color).
   - Patch the JSX script and re-run (do NOT start from scratch unless major restructure).
4. Once approved → confirm the Desktop folder path to the user.

---

## Phase 7 — Desktop Folder Confirmation

After saving, always report:

```
✅ Manual saved to Desktop:
   📁 /Users/designdrop/Desktop/<YYYYMMDD>_<ProductSlug>_Manual/
      ├── <ProductSlug>_Manual.ai
      ├── <ProductSlug>_Manual.pdf
      ├── preview_page_1.png
      ├── preview_page_2.png
      └── ...
```

---

## Key Technical Rules

1. **Always set** `app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;` first.
2. **Never upscale** content — scale factor is capped at 1.0.
3. **Safe area** is always computed as ~7% of the shorter artboard dimension.
4. **Logo** is skipped on the last page by default.
5. **Page number** text (small, bottom-centre, same size as body) goes on every page except the cover.
6. **Text frames** must never overflow — always set `textFrame.textRange.autoLeading = false` and specify leading explicitly.
7. **PDF save** must use `PDFSaveOptions` via `doc.saveAs()` (not `exportFile`) to produce a multi-artboard PDF.
8. **Date folder** format: `YYYYMMDD_<ProductSlug>_Manual` on Desktop.
9. **PNG previews** are exported at **250% scale** (2.5×) for crisp proofing.
10. **Color scheme** — if "bw", use only `RGBColor(0,0,0)` and `RGBColor(255,255,255)`. For brand colors, use specified hex → convert to RGB components.

---

## Activation Example

When user says:
> "make a manual for the Zigma Steam Iron"

→ Immediately ask quick-mode questions:
1. Product name? → *Zigma Steam Iron*
2. Brand? → *Zigma Electricals*
3. Number of pages? → *4*
4. Page size? → *4.1 × 5.5 in*
5. Cover image? → *generate* or *path*
6. Logo path? → *optional*
7. Color scheme? → *bw*
8. Body font size? → *7*
9. Sections? → (multi-select)
10. Website? → *www.zigmaelectricals.com*

Then proceed through Phases 3–7 automatically.

---

## File Naming Convention

| File | Name |
|------|------|
| JSX build script | `build_<product_slug>_manual.jsx` |
| AI master | `<ProductSlug>_Manual.ai` |
| PDF | `<ProductSlug>_Manual.pdf` |
| Page previews | `preview_page_1.png`, `preview_page_2.png`, ... |
| Desktop folder | `YYYYMMDD_<ProductSlug>_Manual/` |

**Product slug** = lowercase, underscores only, no spaces.  
Example: "Zigma Steam Iron" → `zigma_steam_iron`

---

## Reference Implementation

See the completed Zigma Electric Dry Iron manual for a full working example:
- Build script: [`build_zigma_dry_iron_manual_7pt_clean.jsx`](file:///Users/designdrop/Documents/antigravity/modest-bose/build_zigma_dry_iron_manual_7pt_clean.jsx)
- Adjustment script: [`adjust_content_to_new_artboards.jsx`](file:///Users/designdrop/Documents/antigravity/modest-bose/adjust_content_to_new_artboards.jsx)
- Output folder: `/Users/designdrop/Desktop/Zigma_Electric_Dry_Iron_Manual/`
