---
name: klm-design-skill
description: Comprehensive design system and automation skill for KLM and Air France corporate presentations, newsletters, commercial boards, wayfinding, and fare option decks in Adobe Illustrator. Enforces sharp architectural geometry (zero corner roundness), strict 3-tier body typography (24pt / 18pt / 14pt), signature curved header ribbons, dual brandmark positioning, symmetrical grid bounds (52pt to 1868pt), and non-destructive asset handling.
---

# KLM & Air France Universal Design Skill

A generalized, production-ready design system and automation standard for creating, standardizing, or redesigning **KLM Royal Dutch Airlines & Air France** visual assets in Adobe Illustrator.

Use this skill for:
* **Corporate Presentations & Strategy Decks** (e.g. Newsletter Model 2027, strategy updates, bonus models, executive reporting).
* **Commercial Fare Option Boards & Product Tier Comparisons** (Economy, Premium Comfort, Business, La Première).
* **Airport Wayfinding & Passenger Connection Guides** (Transfer boards, terminal directional displays, route network maps).
* **Technical Proposals & Brand Presentations**.

---

## 1. Core Visual Principles & Dual-Brand Identity

The KLM/Air France aesthetic merges Dutch clarity and functional minimalism with French refinement. All compositions must feel spacious, architectural, authoritative, and balanced.

* **Canvas & Margins**:
  * Standard widescreen canvas: **1920 × 1080 pt**.
  * Symmetrical content bounds: Anchored strictly from **`x = 52 pt` to `x = 1868 pt`** (content span **`1816 pt`**).
  * Left and right margins: **`52 pt`** each.
* **Official Color Palette**:
  * **KLM Sky Blue**: `#00A1DE` / `RGB(0, 161, 222)` — Crown emblem, primary brand accents, sky blue category headers.
  * **Royal Blue (Accent & Action)**: `#0800B8` (or `#0800B9`) / `RGB(8, 0, 184)` — Subtitles, section highlights, numbered badges, formula result frames, reward banners, bottom anchor blocks.
  * **Air France Navy**: `#071C5C` / `RGB(7, 28, 92)` — Table header rows, dark slide titles, primary corporate cards, slide divider blocks.
  * **Header Divider Blue**: `#0A00B6` (or `#0E00C4`) / `RGB(10, 0, 182)` — 2 pt continuous curved separator rule.
  * **Air France Red Accent**: `#ED0022` (or `#E5243B`) / `RGB(229, 36, 59)` — Air France accent stroke and negative status cross.
  * **Container Pale Gray**: `#EFF1F5` (or `#F4F6F9`) / `RGB(239, 241, 245)` — Soft cool-neutral background fill for cards and tables.
  * **Header Tint Gray**: `#E8EEF5` / `RGB(232, 238, 245)` — Secondary table header or sub-banner fill.
  * **Border Gray**: `#E2E8F0` / `RGB(226, 232, 240)` — 1 pt subtle structural borders on cards and cells.
  * **Muted Slate Text**: `#64748B` / `RGB(100, 116, 139)` — Explanatory subtext, footnotes, and metadata.
  * **Status Green**: `#00A651` / `RGB(0, 166, 81)` — Positive status checks and benchmark confirmations.
  * **Crisp White**: `#FFFFFF` / `RGB(255, 255, 255)` — Clean background canvas, text on dark cards, and card fills.

---

## 2. Absolute Geometric Constraints

### A. Zero Corner Roundness (Sharp 90° Geometry)
* **STRICT ARCHITECTURAL RULE**: Absolutely **zero corner roundness** (`radius = 0`) across all elements.
* Never use rounded rectangles (`roundRect`) for cards, badges, buttons, score boxes, table rows, or photo masks.
* Every card container, colored header strip, status badge, data table, and image clipping mask must be constructed with sharp, crisp, 90-degree corners.

### B. Grid Locking & Alignment
* Every multi-column layout, card container, and data table must start at **`x = 52 pt`** and terminate at **`x = 1868 pt`**, perfectly matching the outer reach of the signature curved header rule.
* **Internal Padding**: Use a uniform **`32 pt`** padding inside card containers (`24 pt` for 4+ dense columns).
* **Column Gutters**: Maintain consistent **`20 pt` to `30 pt`** gaps between adjacent cards or columns.

---

## 3. Universal Header System & Standardized Coordinates

Every content slide must feature the standardized, branded header architecture:

```
[Slide Title (50 pt / 43 pt)]                                          [Air France | KLM Dual Logo]
[Category Subtitle (32.23 pt #0800B8)]
─────────────────────────────────────────────────────────────╭─────────────────────────────────────
(Curved Header Divider Rule, 2 pt stroke)
```

1. **Slide Title (Main Heading)**:
   * **Font**: `Montserrat-Medium` or `Montserrat-SemiBold`
   * **Color**: `#000000` (or Air France Navy `#071C5C`)
   * **Size**: **`50 pt`** standard (dynamically scale down to **`43 pt`** only if long titles exceed single-line bounds).
   * **Position**: `pos = (49 pt, -137 pt)` (relative to top-left of artboard).
2. **Category Subtitle**:
   * **Font**: `Montserrat-Medium`
   * **Color**: Royal Blue (`#0800B8`)
   * **Size**: **`32.23 pt`**
   * **Position**: `pos = (49 pt, -202 pt)` — provides an exact vertical baseline offset of **`65 pt`** below the title.
3. **Dual Brandmark (Air France / KLM / SkyTeam)**:
   * Vector group containing the Air France wordmark, KLM crown/wordmark, and SkyTeam emblem.
   * **Position**: Aligned top-right at `pos = (1516 pt, -43 pt)`, size `~353 × 52 pt`.
4. **Signature Curved Header Divider Rule**:
   * Continuous **2 pt stroke** (`#0A00B6` / `#0E00C4`), no fill.
   * Spans from `x = 52 pt` to `x = 1868 pt`:
     * Anchor 0: `(52, 284)` — starts on left margin beneath category subtitle.
     * Anchor 1: `(1315, 284)` with out-handle `(1367, 284)` — horizontal lower run.
     * Anchor 2: `(1410, 189)` with in-handle `(1410, 242)` — upward transition curve.
     * Anchor 3: `(1410, 129)` with out-handle `(1410, 123)` — vertical curve.
     * Anchor 4: `(1421, 118)` with in-handle `(1415, 118)` — upper bend.
     * Anchor 5: `(1868, 118)` — terminates on right margin beneath dual brandmarks.
5. **Content Clearance**:
   * Lower content elements must begin at or below **`y = -270 pt`** to guarantee breathing room below the header ribbon.

---

## 4. Strict 3-Tier Body Typographic Scale

To maintain typographic discipline, all text content across the deck—**excluding** the primary slide title (`50 pt` / `43 pt`) and category subtitle (`32.23 pt`)—must strictly adhere to a **3-tier font size limit**:

| Tier | Point Size | Font & Weight | Permitted Roles & Elements |
| :--- | :---: | :--- | :--- |
| **Tier 1 (Large / Key Metric)** | **`24 pt`** | `Montserrat-Medium` / `Bold` | Lead takeaway statements, primary scores & numbers (`50`, `30`, `15`, `0`), formula result headlines, page numbers. |
| **Tier 2 (Medium / Structural)** | **`18 pt`** | `Montserrat-Bold` / `SemiBold` | Card headers, table column headers, section titles, criteria step headers, row labels, callout headers. |
| **Tier 3 (Small / Content Body)** | **`14 pt`** | `Montserrat-Medium` / `Regular` | Body descriptions, bullet list items, formula sub-labels, table secondary labels, footnote disclaimers. |

*Disclaimers and legal footnotes may use `11 pt` to `14 pt` Muted Slate (`#64748B`).*

---

## 5. Modular Slide Layout Archetypes

The design system supports 10 distinct, production-validated slide archetypes:

### Archetype 1: Cover Slide
* Clean minimal presentation cover with large display typography, dates, and metadata.
* Always preserve user manual customizations on Cover (Slide 1 / Artboard 0).

### Archetype 2: Strategy / Context Slide (Split Cards)
* **Left Card**: Major takeaway / goals container (`width ~880 pt`) with `24 pt` lead sentence and `14 pt` bullet items.
* **Right Card**: Background / "Why Now?" container with `18 pt` header and `14 pt` body paragraphs.

### Archetype 3: Mathematical Formula & Pipeline Slide
* **Top Pipeline**: Sequential sharp rectangular formula boxes (e.g. `340 × 150 pt` each) with `+` and `=` operator symbols, culminating in a highlighted result box (`24 pt` result text).
* **Bottom Pillars**: 3-column assessment cards with sharp square check badges (`28 × 28 pt`) and `14 pt` requirement bullets.

### Archetype 4: Multi-Pillar Comparison Cards (3 or 4 Columns)
* Equal-width sharp cards with distinct colored top accent bars:
  * Column 1: Air France Navy (`#071C5C`)
  * Column 2: KLM Sky Blue (`#00A1DE`)
  * Column 3: Royal Blue (`#0800B8`)
* Interior: `18 pt` card header, `14 pt` bullet points, and threshold qualification badges.

### Archetype 5: Criteria Split with Photography
* **Left Column**: Stacked criteria cards with sharp square number badges (`44 × 44 pt`, Royal Blue fill with white bold `18 pt` number).
* **Right Column**: Sharp rectangular photo frame (`width ~880 pt`, `0 radius` clipping mask) housing authentic business/lifestyle photography.

### Archetype 6: Data & Incentive Scoring Tables
* Sharp container with an Air France Navy header row (`#071C5C` fill, white `18 pt` bold text).
* Highlighted target/benchmark column (Royal Blue `#0800B8` or pale blue tint `#EFF6FF`).
* Centered vector status icons (checkmarks, crosses) and sharp bottom score boxes with **`24 pt`** bold numbers.

### Archetype 7: 2×2 Matrix & Action Grid
* 4 sharp quadrant cards with square check badges and `14 pt` action descriptions.
* Full-width sharp bottom reward/summary banner in solid Royal Blue (`#0800B8`) with **`24 pt`** white text.

### Archetype 8: Section Dividers & Break Slides
* **Left Half**: Solid Royal Blue (`#0800B8`) or Navy (`#071C5C`) block (`width = 960 pt`, full height) featuring large white title typography (`60 pt+`).
* **Right Half**: Edge-to-edge high-resolution photography.

### Archetype 9: Appendix & Qualification Tables
* Left explanatory panel (`width ~560 pt`) with `18 pt` intro and `14 pt` qualification rules.
* Right multi-column scoring matrix table (`width ~1230 pt`) with `24 pt` point brackets.

### Archetype 10: Commercial Fare Options & Wayfinding (Original Core)
* 3-tier, 2-tier, or 4-tier cabin fare cards (Light, Standard, Flex) with fixed height (`664 pt`), sharp white/pale-gray containers, bottom flexibility blocks, and standardized SVG status icons.

---

## 6. Status Icons & Vector Assets

Standardized from 96×96 SVG coordinate space:
* **Checkmark Path (21 × 15 pt)**:
  `rawPts = [[86.1, 15.8], [34.9, 64.2], [10.3, 39.0], [1.8, 47.1], [34.5, 80.7], [43.1, 72.7], [94.2, 24.2]];`
  Scaled to `size = 21`, closed path, no stroke.
* **Cross Path (16 × 16 pt)**:
  `rawPts = [[83.4, 21.1], [74.9, 12.6], [48.0, 39.5], [21.1, 12.6], [12.6, 21.1], [39.5, 48.0], [12.6, 74.9], [21.1, 83.4], [48.0, 56.5], [74.9, 83.4], [83.4, 74.9], [56.5, 48.0]];`
  Scaled to `size = 16`, closed path, no stroke.

---

## 7. Non-Destructive Workflow & Automation Rules

1. **Direct In-App Execution**:
   * Always execute modifications directly against the active document in Adobe Illustrator via `osascript -e 'tell application "Adobe Illustrator" to do javascript file "..."'`.
   * Never provide scripts to the user expecting them to run them manually.
2. **Preserve User Edits (Non-Destruction)**:
   * **Artboard 0 / Slide 1**: Never overwrite or delete user manual edits on Slide 1. Always inspect existing artwork and protect user layers.
   * If the user manually calibrates header spacing or positions on any slide, read those coordinates and use them as the master template.
3. **Safe Asset Preservation**:
   * Before rebuilding or clearing layers, scan for existing placed/embedded images (`placedItems`) and vector logos (`groupItems`), store references in a preservation list, and re-parent them safely so they are never lost.
4. **ExtendScript ES3 & Character Encoding Constraints**:
   * Use `var` exclusively (no `let`, `const`, arrow functions, `forEach`, or `map`).
   * Never use raw Unicode punctuation (`—`, `–`, `“`, `”`) in string literals. Use ASCII `-` or escape sequences (`\u2013`, `\u00E8`).
   * Always start ExtendScript scripts with:
     ```javascript
     app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
     ```
5. **Sharp Clipping Mask Construction**:
   Always place the mask at the beginning of the group before setting `group.clipped = true`:
   ```javascript
   var group = layer.groupItems.add();
   var mask = group.pathItems.rectangle(top, left, width, height); // Sharp 90-degree rectangle
   mask.clipping = true;
   var placed = group.placedItems.add();
   placed.file = photoFile;
   placed.embed();
   mask.move(group, ElementPlacement.PLACEATBEGINNING);
   group.clipped = true;
   ```
