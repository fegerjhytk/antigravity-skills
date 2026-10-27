# KLM & Air France Design Tokens & Coordinate Reference

This document provides exact spatial coordinates, color tokens, typographic settings, and vector path definitions for the KLM and Air France dual-brand design system.

---

## 1. Color Tokens

| Token Name | HEX | RGB | Illustrator `RGBColor` Usage | Primary Application |
| :--- | :---: | :---: | :--- | :--- |
| `KLM_SKY_BLUE` | `#00A1DE` | `(0, 161, 222)` | `r=0, g=161, b=222` | KLM brand mark, secondary category headers, sky blue accent strokes |
| `ROYAL_BLUE` | `#0800B8` | `(8, 0, 184)` | `r=8, g=0, b=184` | Subtitles, numbered badges, formula result frames, reward banners |
| `AF_NAVY` | `#071C5C` | `(7, 28, 92)` | `r=7, g=28, b=92` | Table header rows, dark slide titles, primary corporate cards, solid divider blocks |
| `HEADER_RULE_BLUE` | `#0A00B6` | `(10, 0, 182)` | `r=10, g=0, b=182` | 2 pt signature curved header ribbon |
| `AF_RED` | `#ED0022` | `(237, 0, 34)` | `r=237, g=0, b=34` | Air France accent brandmark stroke, negative status cross (`#E5243B`) |
| `CONTAINER_PALE_GRAY` | `#EFF1F5` | `(239, 241, 245)` | `r=239, g=241, b=245` | Standard card container fill, table container background |
| `HEADER_TINT_GRAY` | `#E8EEF5` | `(232, 238, 245)` | `r=232, g=238, b=245` | Sub-header bands, secondary table header shading |
| `BORDER_GRAY` | `#E2E8F0` | `(226, 232, 240)` | `r=226, g=232, b=240` | 1 pt structural borders on cards and cells |
| `MUTED_SLATE` | `#64748B` | `(100, 116, 139)` | `r=100, g=116, b=139` | Footnotes, legal disclaimers, metadata subtext |
| `STATUS_GREEN` | `#00A651` | `(0, 166, 81)` | `r=0, g=166, b=81` | Positive benchmark checkmarks |
| `CRISP_WHITE` | `#FFFFFF` | `(255, 255, 255)` | `r=255, g=255, b=255` | Primary canvas, card fills, text on dark containers |

---

## 2. Canvas & Grid Bounds (1920 × 1080 pt)

Illustrator coordinates: `(0, 0)` is top-left of the artboard. All internal Y values are negative when moving downward from the top edge.

* **Artboard Dimensions**: `Width = 1920 pt`, `Height = 1080 pt`.
* **Outer Symmetrical Grid**:
  * `Left = 52 pt`
  * `Right = 1868 pt`
  * `Content Width = 1816 pt` (Matches the exact span of the curved header ribbon)
  * `Left Margin = 52 pt`, `Right Margin = 52 pt`
* **Internal Padding**:
  * Standard cards: `32 pt` on all sides.
  * Dense multi-column layouts (4+ columns): `24 pt`.
* **Gutters**:
  * 2-column split: `32–40 pt`.
  * 3-column split: `24–30 pt`.
  * 4-column split: `20–26 pt`.

---

## 3. Header Architecture & Exact Positions

All coordinates relative to artboard origin `(x0, y0)`:

| Component | Font & Size | Color | Position `[Left, Top]` | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Main Slide Title** | `Montserrat-Medium` 50 pt | `#000000` | `[x0 + 49, y0 - 137]` | Scale to 43 pt if exceeding 1300 pt width |
| **Category Subtitle** | `Montserrat-Medium` 32.23 pt | `#0800B8` | `[x0 + 49, y0 - 202]` | Exact 65 pt vertical baseline offset |
| **Curved Divider Rule** | Continuous 2 pt stroke | `#0A00B6` | `x = 52` to `x = 1868` | Spans across slide, sweeping under logo |
| **Dual Brandmark** | Vector Group (~353×52 pt) | Full Color | `[x0 + 1516, y0 - 43]` | Air France + KLM + SkyTeam |
| **Content Area Start** | N/A | N/A | `Top = y0 - 270` to `-300` | Generous breathing room below divider |

---

## 4. Signature Curved Header Ribbon Bezier Coordinates

Path coordinates for `line.setEntirePath()`:
1. `Anchor 0`: `[x0 + 52, y0 - 284]` (Left edge beneath category subtitle)
2. `Anchor 1`: `[x0 + 1315, y0 - 284]` | `rightDirection = [x0 + 1367, y0 - 284]`
3. `Anchor 2`: `[x0 + 1410, y0 - 189]` | `leftDirection = [x0 + 1410, y0 - 242]`
4. `Anchor 3`: `[x0 + 1410, y0 - 129]` | `rightDirection = [x0 + 1410, y0 - 123]`
5. `Anchor 4`: `[x0 + 1421, y0 - 118]` | `leftDirection = [x0 + 1415, y0 - 118]`
6. `Anchor 5`: `[x0 + 1868, y0 - 118]` (Right edge beneath dual brandmark)

Stroke: `2 pt`, color: `#0A00B6` / `#0E00C4`, `filled = false`.

---

## 5. Strict 3-Tier Typographic Scale

| Tier | Size | Font & Weight | Permitted Elements |
| :--- | :---: | :--- | :--- |
| **Heading** *(Excluded)* | `50 pt` (`43 pt`) | `Montserrat-Medium` | Main Slide Title |
| **Subtitle** *(Excluded)* | `32.23 pt` | `Montserrat-Medium` | Category Subtitle (`#0800B8`) |
| **Tier 1 (Large / Key Metric)** | **`24 pt`** | `Montserrat-Medium` / `Bold` | Lead takeaway sentences, primary numbers & scores (`50`, `30`, `15`, `0`), formula result headlines, page numbers |
| **Tier 2 (Medium / Structural)** | **`18 pt`** | `Montserrat-Bold` / `SemiBold` | Card headers, table column headers, section titles, criteria step headers, row labels, callout headers |
| **Tier 3 (Small / Content Body)** | **`14 pt`** | `Montserrat-Medium` / `Regular` | Body descriptions, bullet list items, formula sub-labels, table secondary labels, footnote disclaimers |

---

## 6. Vector Status Glyphs

### Checkmark (21 × 15 pt)
```javascript
var checkPts = [[86.1, 15.8], [34.9, 64.2], [10.3, 39.0], [1.8, 47.1], [34.5, 80.7], [43.1, 72.7], [94.2, 24.2]];
```
Scale factor: `21 / 96`. Closed path, filled, no stroke.

### Cross (16 × 16 pt)
```javascript
var crossPts = [[83.4, 21.1], [74.9, 12.6], [48.0, 39.5], [21.1, 12.6], [12.6, 21.1], [39.5, 48.0], [12.6, 74.9], [21.1, 83.4], [48.0, 56.5], [74.9, 83.4], [83.4, 74.9], [56.5, 48.0]];
```
Scale factor: `16 / 96`. Closed path, filled, no stroke.
