---
name: design-starting-point
description: Sets up a clean, unflattened Design Starting Point (design journal canvas) or transforms existing templates in Adobe Illustrator from a user brief via headless ExtendScript. Strictly enforces brand-compliant file naming, purges legacy branding artifacts, extracts official Figma vector marks, standardizes a strict two-tier typography hierarchy (64 pt headlines / 28 pt body), applies punchline accent color highlights, maintains sharp 90° container geometry, and prevents text overlap/overflow across multi-slide carousels.
version: 2.0.0
triggers:
  - "design starting point"
  - "setup brief in illustrator"
  - "start carousel from brief"
  - "brand carousel template"
  - "template transformation"
  - "design journal setup"
---

# Design Starting Point & Brand Template Transformation Skill

This skill governs both the initial setup of design starting points from briefs and the systematic transformation of existing template decks into brand-compliant Adobe Illustrator CC carousels.

---

## 1. Core Philosophy & Non-Negotiable Rules

### A. Brand File Naming Sovereignty
- **Always Rename to Match Active Brand**: Never work inside or leave a document named after a legacy client, agency, or template (e.g., `..._ORANGE FOUNTAIN FILMMAKERS.ai`).
- **Immediate Save-As**: Before or immediately during layout updates, save the active document using the official brand name convention (e.g., `~/Desktop/Template Items for MuseyxMNTR 3_<BrandName>.ai` or `~/Desktop/<BrandName>_Carousel_Master.ai`). Keep the newly renamed document active in Illustrator.

### B. Legacy Brand Artifact Purge vs. Structural Retention
- **Purge Obsolete Brand Assets**: Remove all legacy client logos, watermark symbols (e.g., old film reels, cameras), and brand-specific decorative shapes (e.g., rounded semicircular cutouts, old brand icons).
- **Retain Common Structural Lines**: Preserve universal template scaffolding—such as vertical divider lines, grid axes, and column guides. If text collides with a structural line, **adjust typography scale and positioning**, never delete the template scaffolding.

### C. Official Figma Vector Marks (No Approximations)
- **Direct SVG Extraction**: Never draw synthetic approximations of brand logos or wordmarks. Always extract the official vector SVG mark directly from Figma or brand guideline assets.
- **Adaptive Slide Contrast**:
  - **Light / Paper Backgrounds**: Brand accent for brackets/dots (e.g., Coral `#EF615C`), dark tone for wordmark letters (e.g., Ink `#1B1917`).
  - **Dark / Ink Backgrounds**: Brand accent for brackets/dots (e.g., Coral `#EF615C`), light tone for wordmark letters (e.g., Paper `#F4EFE7`).
- **Compact Brand Marks**: Use the official compact monogram or badge (e.g., `[S]` compact mark, 167 × 167 pt) on secondary narrative slides to anchor content alongside body copy.

### D. Strict Two-Tier Typography Scale Across All Pages
- **Uniform Headline Scale**: Primary display headlines across all slides (slides 1 through 8, including cover and question variations) must share an identical font size and leading (e.g., **64 pt** `LibreCaslonText-Bold`, **80 pt leading**).
- **Uniform Subheading & Body Scale**: Supporting subheadings, bullet points, and explanatory text must share a consistent secondary size (e.g., **28 pt** `PublicSansRoman-Medium`, **38–42 pt leading**).
- **Ancillary Elements**: Handles (`@user`) at **26.4 pt**; CTA button text at **30–32 pt Bold**.
- **Variation Resilience**: When slides feature alternate variations (e.g., Cover Option 1 vs. 2, Outro Option 1 vs. 2), never break the font size hierarchy to accommodate longer text; use multi-line wrapping instead.

### E. Brand Accent Highlighting
- **Punchline Word Accents**: In primary headlines, emphasize key conceptual words or punchlines (typically 2–3 words, e.g., "Lack Impact.", "A Human Story.", "Put It To Work.") by shifting their fill color to the brand accent (e.g., Coral `#EF615C`).

### F. Sharp 90° Geometry (Zero Corner Radius)
- **No Unrequested Rounded Corners**: Unless explicitly called for in the Figma brand kit, all container boxes, card backgrounds, framing outlines, badges, and CTA buttons must feature sharp, architectural **90° corners** (`cornerType = CornerType.ROUNDED` is forbidden).

### G. Text Overflow & Area Text Fallback Protocol
- **Zero Artboard / Container Blowout**: Text must never extend past artboard boundaries or container card edges.
- **Convert Runaway Point Text to Area Text**: If single-line point text exceeds container width, immediately convert it to an Area Text frame (`doc.textFrames.areaText(rect)`) with explicit width constraints (e.g., 500 pt width) and balanced line wrapping.

---

## 2. Artboard-Specific Layout Blueprint

For standard 8-artboard carousel decks (`1080 × 1350 pt` 4:5 portrait):

| Slide | Role | Layout & Alignment Rules |
| :--- | :--- | :--- |
| **Slide 1** | Cover (Text & Line) | Top headline (64 pt) finishes with a >= 25 pt gap above the vertical divider line (`top <= 299 pt`). Subheading (28 pt) starts below the line bottom. Zero line-text overlap. |
| **Slide 2** | Cover (Photo & Text) | Headline and subheading must be placed strictly below the photo bounds (`y <= 112 pt` for headline, `y <= -235 pt` for subhead) so typography never collides with image subjects. |
| **Slide 3** | Brand Narrative | Dual-column split: Left anchor holds the official compact monogram (`167 × 167 pt`); right column holds the narrative body copy (`width ~534 pt`). |
| **Slide 4** | The Problem Card | Centered card container with sharp 90° corners. Text set as a 3-line Area Text paragraph (`width ~500 pt`) perfectly centered inside the card. |
| **Slide 5** | Multi-Point Comparison | Left side of vertical divider holds numbered bracket badges (`01`, `02`, `03`); right side holds left-aligned explanatory text starting at `x >= 1750 pt`, preventing right-edge clipping. |
| **Slide 6** | Dual-Tier Comparison | Symmetrical comparison layout. Upper and lower questions uniformly styled at 64 pt / 80 pt leading with clean ASCII quotation marks. |
| **Slide 7** | Outro / Next Steps | Sharp rectangular framing box. Subheading right-aligned to box edge. Bottom CTA button holds horizontally centered bold text ("Let's Talk") paired with vector arrow `→`. |
| **Slide 8** | Final Call To Action | Centered CTA button with bold label and vector arrow `→`. Official brand logo anchored at the standard top header position. |

---

## 3. Automation & Verification Protocol

1. **Pre-flight Check**: Verify that all required fonts are installed in Illustrator by checking their PostScript names via ExtendScript.
2. **Execute Headless Updates**: Run layout transformations via `/tmp/update_deck.jsx` evaluated through osascript.
3. **Automated Mathematical Audit**: Run a verification script that iterates over all artboards and asserts:
   - All headline text frames match the standardized headline font and size (`64 pt`).
   - No text frame `geometricBounds` exceed their parent artboard's `[abLeft, abTop, abRight, abBottom]`.
   - Vector logos are present on all artboards with correct fill colors.
   - All CTA buttons contain centered text and arrows.
4. **Lifecycle Rule**: Keep the document open in Adobe Illustrator so the user can immediately inspect and scrub the live canvas.
