---
name: design-starting-point
description: Sets up a clean, unflattened Design Starting Point (design journal canvas) in Adobe Illustrator from a user brief via headless ExtendScript. Strictly forbids assuming or pulling fonts, colors, or sizes from unrelated local files—always asks the user for Artboard Size, Font Family, Color Palette, and Layout Structure first, uses the brief heading strictly as the .ai filename, clips full-bleed images to each artboard boundary so they never overlap, divides slide copy after the full stop into Sub-Font and larger Main-Font (highlighted) parts with consistent sizes across all pages, and places images and editable text frames onto separate layers.
version: 1.3.0
triggers:
  - "design starting point"
  - "setup brief in illustrator"
  - "start carousel from brief"
  - "design journal setup"
---

# Design Starting Point (Illustrator Brief Setup) Skill

## 1. Core Philosophy & Strict Rules
- **Zero Unrequested Assumptions**: **NEVER** silently copy, infer, or borrow fonts, colors, sizes, or styling from unrelated local scripts, JSON files, or previous `.jsx` files on disk.
- **Ask First (`ask_question`)**: If the user's brief does not explicitly state any of the following 4 parameters, you **MUST** ask the user before generating the Illustrator script:
  1. **Artboard Size & Aspect Ratio** (e.g., `1080 × 1350 px` 4:5 Portrait, `1080 × 1080 px` 1:1 Square, `1080 × 1920 px` 9:16 Vertical, or custom).
  2. **Font Family / Typeface** (Main Highlighted Font + Sub-Font / Body Font).
  3. **Color Palette / Theme** (e.g., Plain White Artboards + Black Text neutral starting canvas, or user-specified colors).
  4. **Layout Structure** (e.g., Full-bleed clipped image on `Images` layer + editable divided text frames on `Text` layer above).
- **Brief Heading = File Name Only (Not Artboard Text)**:
  - The top line / title of the brief (e.g., `1. SHINE A LIGHT - World Children’s Day (Nov 20)`) is the **File Name** (`SHINE A LIGHT - World Children's Day (Nov 20).ai`), **NOT** slide content. Never place the file title onto Artboard 1 unless explicitly instructed. Only place the actual `SLIDE 1` .. `SLIDE N` copy on the artboards.
- **Always Clip Proportionally Scaled Images to Artboard Bounds**:
  - Whenever an image is scaled proportionally to cover an artboard (`Math.max(W / origW, H / origH)`), it **MUST** be placed inside a `clipGroup` (`groupItems.add()`) with a `W × H` clipping rectangle (`clipMask.clipping = true; clipGroup.clipped = true;`) aligned to that artboard's exact `[abLeft, abTop, W, H]` boundary so images never bleed outside the artboard or overlap neighboring artboards.
- **Two-Part Content Division & Main vs. Sub-Font Hierarchy (Consistent Across All Pages)**:
  - Divide each slide's copy into **two parts** (at the sentence break / full stop `.` or em-dash `—` where the highlighted thought begins), with **zero repeated content**:
    - **Sub-Font Part (`Slide_X_SubText`)**: Supporting sentence(s), styled with the Sub-Font (e.g., `Inter-Regular`) at a smaller size (`SUB_FONT_SIZE = 28 pt`, `SUB_LEADING = 38 pt`).
    - **Main Font / Highlighted Part (`Slide_X_MainHighlight`)**: Highlighted / punchline sentence(s) after the full stop, styled with the Main Font (e.g., `PlayfairDisplay-Bold`) at a **larger font size** (`MAIN_FONT_SIZE = 46 pt`, `MAIN_LEADING = 58 pt`) to establish clear visual hierarchy.
  - **Same Sizes Across All Pages**: `MAIN_FONT_SIZE` is identical across every slide in the document, and `SUB_FONT_SIZE` is identical across every slide in the document.
- **Clean Starting Canvas**: Do not add unrequested decorative bars, badges, footers, or background shapes unless explicitly requested by the user.

---

## 2. Step-by-Step Workflow

### Step 1: Parse the Brief & Ask Missing Parameters
1. Extract:
   - **File Name**: From the brief's top heading (strip leading numbering like `1. `).
   - **Slides (`1..N`)**: Verbatim slide copy divided at the sentence break into `part1` (Sub-Font) and `part2` (Main Highlighted Font) with zero repetition, plus any linked/referenced images per slide.
2. Call `ask_question` to ask the user for any of the 4 parameters not explicitly stated in the brief:
   - Artboard dimensions
   - Font family (Main Font + Sub-Font)
   - Starting color palette
   - Image + Text layer arrangement

### Step 2: Download & Normalize Brief Images
1. Download any linked images (e.g., Google Drive `https://drive.google.com/uc?export=download&id=<FILE_ID>`) into `~/Downloads/`.
2. Verify image format using `file`. If any downloaded `.jpg` is actually a `HEIF`/`HEVC` container (common with Google Drive exports), convert it in-place to baseline JPEG before placing in Illustrator:
   ```bash
   sips -s format jpeg -s formatOptions 95 "$f" --out "${f}.tmp.jpg" && mv "${f}.tmp.jpg" "$f"
   ```

### Step 3: Verify PostScript Font Names in Illustrator
Verify the exact PostScript font names installed in Illustrator for the user's chosen typeface (e.g., `PlayfairDisplay-Bold`, `Inter-Regular`) before generating the `.jsx` script.

### Step 4: Generate & Run Headless ExtendScript
Create the `.jsx` script ([setup_carousel_starting_point.jsx](./scripts/setup_carousel_starting_point.jsx)) with two clean layers:
- **`Images` (Bottom Layer)**: Places each slide's image scaled proportionally (`Math.max(W / origW, H / origH)`) and clipped inside a `W × H` clipping mask group (`clipGroup.clipped = true`) on its corresponding artboard.
- **`Text` (Top Layer)**: Places two editable `areaText` frames per slide (`SubText` at `28 pt` + `MainHighlight` at `46 pt`) with consistent sizes across all pages.
- Save directly to `~/Desktop/<Brief_Title>.ai`.
