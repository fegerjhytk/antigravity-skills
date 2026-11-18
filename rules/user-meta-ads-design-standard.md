# User Meta Ads Design Standard (Gold Standard Reference)
*Derived from human master creative: `/Users/admin/Desktop/Meta Ads Creatives/Meta Ads Creatives.ai`*

This ruleset codifies the user's authentic design DNA and layout architecture for all future luxury real estate Meta Ads.

---

## 1. Brand & Header Lockup (Top Zone)
- **Top Margin**: `48 pt` from artboard top ($y = 1032\text{ pt}$).
- **Left Margin Alignment**: Aligns strictly to the **64 pt Vertical Master Guideline** ($x = 64\text{ pt}$).
- **Left Co-Branding**:
  - Two client/agency logos placed side-by-side:
    `[Silver Oak Properties Logo] | [Project Developer Logo]`
  - Divided by a clean $1\text{ pt}$ vertical hairline divider (`stroke: #002644` at 40% opacity, height $\approx 72\text{ pt}$).
- **Right QR Code**:
  - Precision high-resolution QR code placed at top-right ($x \approx 920\text{ pt}$, $y \approx 48\text{ pt}$, size $\approx 100 \times 100\text{ pt}$).

---

## 2. Headline Typography: Editorial Didone Luxury
- **Alignment**: Snaps strictly to the **64 pt Vertical Master Guideline** ($x = 64\text{ pt}$, $y = 908\text{ pt}$).
- **Typeface**: **`IvyPrestoDisplay`** (High-Contrast Editorial Modern Serif).
- **Size & Leading**: $56.5\text{ pt}$ font size, strictly uniform $60\text{ pt}$ leading, tracking $+30$, with zero space before/after paragraphs (`spaceBefore = 0, spaceAfter = 0`).
- **Weight Pairing**:
  - Line 1: `YOUR ICONIC` (SemiBold, Deep Navy `#002644`)
  - Line 2: `WATERFRONT` (SemiBold, Deep Navy `#002644`)
  - Line 3: `RESIDENCE` (**Italic**, Pure White `#FFFFFF`)
  - Line 4: `STARTS HERE!` (**SemiBold Italic**, Pure White `#FFFFFF`)
- **Key Principle**: Color transitions seamlessly from Deep Navy (against the light cyan upper sky) to Pure White (against the deeper azure lower sky), creating dramatic editorial contrast.

---

## 3. The 2-Tier Floating Price Card (Middle Left)
- **Alignment**: Snaps strictly to the **64 pt Vertical Master Guideline** ($x = 64\text{ pt}$, $y = 653\text{ pt}$, $w = 422\text{ pt}, h = 139\text{ pt}$).
- **Corner Radius**: $14\text{ pt}$.
- **Structure**:
  - **Upper Header Bar** ($h = 66\text{ pt}$):
    * Fill: Frosted ice-cyan gradient (`#C2EEFF` to `#E0F5FF`).
    * Copy: `OWN A FULLY FURNISHED RESIDENCE AT SHAHRUKHZ FROM`
    * Font: `AkmornGrotesque-Bold`, $20\text{ pt}$, leading $23\text{ pt}$, tracking $0$, deep navy `#002644`.
  - **Lower Price Tier** ($h = 73\text{ pt}$):
    * Fill: Crisp White `#FFFFFF`.
    * Copy: `AED 1.65 MILLION`
    * Font: `AkmornGrotesque-Bold`, $37.3\text{ pt}$, leading $41.2\text{ pt}$, tight tracking $-20$, deep navy `#002644`.
- **Shadow**: Real native soft drop shadow (`Multiply`, 12% opacity, $Y = 5\text{ pt}$, Blur $14\text{ pt}$).

---

## 4. The Unified 6-Pointer Amenity Card (Bottom Center)
- **Bounds**: **Strictly Centered Horizontally** across artboard width:
  $x = 111\text{ pt}$ ($w = 858\text{ pt}$, leaving exact $111\text{ pt}$ margins on both left and right), $y = 282\text{ pt}$ from bottom ($h = 176\text{ pt}$).
- **Corner Radius**: $16\text{ pt}$.
- **Background**: Frosted white glass with subtle ice-cyan gradient wash and real drop shadow ($Y = 6\text{ pt}$, Blur $16\text{ pt}$, Multiply).
- **Internal 3-Column × 2-Row Matrix (Evenly Distributed)**:
  - Column 1: Rule at $x = 162\text{ pt}$, Text at $x = 173\text{ pt}$ (`STUNNING WATERFRONT VIEWS` / `PAY ONLY 30% TO BOOK YOUR UNIT`)
  - Column 2: Rule at $x = 435\text{ pt}$, Text at $x = 446\text{ pt}$ (`STUDIOS TO 3-BEDROOM RESIDENCES` / `10 MINS TO DOWNTOWN/BURJ KHALIFA`)
  - Column 3: Rule at $x = 771\text{ pt}$, Text at $x = 782\text{ pt}$ (`PREMIUM ITALIAN FITTINGS` / `40+ WORLD CLASS AMENITIES`)
- **Pointer Formatting**:
  - Vertical accent bar `|` in deep navy (`#002644`, $2\text{ pt}$ width, $35\text{ pt}$ height).
  - Copy: `AkmornGrotesque-Bold`, $19.5\text{ pt}$, leading $21.5\text{ pt}$, dense modern tracking $-50$, deep navy `#002644`.
  - `PAY ONLY 30% TO BOOK YOUR UNIT` lives as Item #2 of Column 1, **never** as a disconnected top pill with an AI dot.

---

## 5. Call To Action (CTA): Pure Typographic Elevation
- **Bounds**: **Strictly Centered Horizontally** at bottom over turquoise pool water ($x = 352\text{ pt}$, $y = 65\text{ pt}$ from bottom, $w = 376\text{ pt}$, $h = 45\text{ pt}$).
- **Style**: **Border-free, button-free pure typography**!
- **Font**: `AkmornGrotesque-Black`, $36.5\text{ pt}$, leading $42.4\text{ pt}$, tracking $+20$, Pure White `#FFFFFF`.
- **Text**: `GET THE PRICE LIST` floating directly over water.

---

## 6. Zero Gradient Seam & Full-Bleed Overlay Rule
- **Never Partial-Height**: NEVER create partial-height bounding boxes (e.g., $h = 600\text{ pt}$ on a $1080\text{ pt}$ canvas) for sky overlays, shadows, or vignettes. Partial-height shapes leave visible horizontal demarcation seams across architectural facades and hero photography.
- **Full-Artboard Dimensions**: Always construct atmospheric gradient overlays as **full-bleed canvas shapes** ($1080 \times 1080\text{ pt}$) anchored at $(0, 1080)$, perfectly matching the artboard bounds so no vector edges exist within the visible artwork.
- **Vertical Linear Flow**: Always set `angle = -90` (strictly vertical top-to-bottom) for sky contrast, fading from subtle navy/white at $0\%$ to $0\%$ opacity at midpoint ($30\% - 50\%$).
- **Vibrant Pool Glow**: Bottom atmospheric overlays must also use full canvas width and fade upwards (`angle = 90`) from pool cyan to $0\%$ opacity with zero hard edges.

---

## 7. Dynamic Safe Area Margin (5% – 10%)
- **Non-Image Elements Rule**: All visual elements other than background hero photography and atmospheric gradient overlays MUST be placed strictly within an internal Safe Area margin.
- **Dynamic Context Sizing**:
  * **5% ($54\text{ pt}$)**: Minimal copy layouts maximizing photographic depth.
  * **6% – 8% (Default 7% / $75.6\text{ pt}$)**: Balanced luxury layouts.
  * **10% ($108\text{ pt}$)**: Dense content or high-complexity compositions.
- **Application**: Left, right, top, and bottom bounds for typography, cards, and CTA lockups are bounded by this margin to guarantee zero edge clipping across all display sizes and ad formats.

