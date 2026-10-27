---
name: illustrator-print-friendly-redesign
description: Automatically redesigns multi-page Adobe Illustrator (.ai) presentations or handbooks to be print-friendly for any color palette. Dynamically detects brand colors (dark background color, brand dark text color, and accent colors), keeps the cover page dark, inverts pages 2+ to white backgrounds, and maps white text/lines to the document's brand dark color while strictly preserving all accent colors.
---

# Dynamic Illustrator Print-Friendly Redesign Skill

This skill automates the batch conversion of dark-themed Adobe Illustrator presentations, course handbooks, and multi-artboard documents into ink-efficient, print-friendly white layouts for **any document, regardless of its brand colors**.

## Core Principles (Dynamic Color Handling)

1. **Never Assume Fixed Colors**:
   - Brand palettes vary per project: dark backgrounds may be dark navy, charcoal, forest green, deep purple, or rich black.
   - Accent colors may be cyan, orange, gold, magenta, electric green, etc.

2. **Automatic Palette Detection**:
   - **Cover / Title Page (Artboard 1)**: Analyzed to identify the document's **Primary Dark Brand Color** (the dominant dark background color).
   - **Accent Detection**: Colors with high saturation or non-neutral hue (vibrant accents) are dynamically identified and **preserved untouched**.
   - **White Detection**: Any pure or near-white color (`RGB > 240` or `CMYK 0,0,0,0`) on dark backgrounds is targeted for conversion.

3. **Transformation Rules (Artboards 2+)**:
   - **Backgrounds**: Full-page dark backgrounds $\rightarrow$ **Pure White (`#ffffff`)**.
   - **Body & Heading Text**: White text $\rightarrow$ Document's **Primary Brand Dark Color**.
   - **Accent Elements**: All accent colors $\rightarrow$ **Strictly Preserved**.
   - **Dividers & Strokes**: White strokes $\rightarrow$ Document's **Primary Brand Dark Color**.
   - **Containers / Card Shapes**: Dark container boxes $\rightarrow$ **White Cards with Stroke**.

4. **Clean Execution**:
   - Direct all temporary logs to system temp directory (`Folder.temp` / `/tmp/`), never to the Desktop.

---

## Dynamic Automation Script Template

```javascript
#target illustrator

// Helper to calculate luminance of an RGB color (0.0 = black, 1.0 = white)
function getLuminance(c) {
    if (!c) return 1.0;
    try {
        if (c.typename === "RGBColor") {
            return (0.299 * c.red + 0.587 * c.green + 0.114 * c.blue) / 255.0;
        } else if (c.typename === "CMYKColor") {
            // Rough CMYK to luminance approximation
            var k = c.black / 100.0;
            var cVal = (c.cyan / 100.0) * (1 - k) + k;
            var mVal = (c.magenta / 100.0) * (1 - k) + k;
            var yVal = (c.yellow / 100.0) * (1 - k) + k;
            return 1.0 - (0.299 * cVal + 0.587 * mVal + 0.114 * yVal);
        } else if (c.typename === "GrayColor") {
            return (100.0 - c.gray) / 100.0;
        }
    } catch(e) {}
    return 1.0;
}

// Helper to check if a color is an accent (saturated color that is neither pure white nor dark neutral)
function isAccentColor(c) {
    if (!c) return false;
    try {
        if (c.typename === "RGBColor") {
            var r = c.red, g = c.green, b = c.blue;
            var max = Math.max(r, g, b);
            var min = Math.min(r, g, b);
            var sat = (max === 0) ? 0 : (max - min) / max;
            var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0;
            // High saturation and moderate-to-high luminance = Accent
            return sat > 0.35 && lum > 0.25;
        }
    } catch(e) {}
    return false;
}

function runDynamicPrintFriendlyRedesign() {
    var doc = app.activeDocument;
    var ab1 = doc.artboards[0].artboardRect; // [left, top, right, bottom]

    // 1. Detect Document Primary Dark Color from Cover (Artboard 1)
    var brandDarkColor = null;
    for (var p = 0; p < doc.pathItems.length; p++) {
        var pi = doc.pathItems[p];
        var ib = pi.geometricBounds;
        var cx = (ib[0] + ib[2]) / 2;
        var cy = (ib[1] + ib[3]) / 2;
        if (cx >= ab1[0] - 10 && cx <= ab1[2] + 10 && cy <= ab1[1] + 10 && cy >= ab1[3] - 10) {
            var w = ib[2] - ib[0];
            var h = ib[1] - ib[3];
            if (w >= 500 && h >= 650 && pi.filled) {
                var lum = getLuminance(pi.fillColor);
                if (lum < 0.35) {
                    brandDarkColor = pi.fillColor;
                    break;
                }
            }
        }
    }

    // Default fallback if not found on cover
    if (!brandDarkColor) {
        brandDarkColor = new RGBColor();
        brandDarkColor.red = 13;
        brandDarkColor.green = 36;
        brandDarkColor.blue = 64;
    }

    var whiteColor = new RGBColor();
    whiteColor.red = 255;
    whiteColor.green = 255;
    whiteColor.blue = 255;

    function isPastPage1(bounds) {
        var cx = (bounds[0] + bounds[2]) / 2;
        var cy = (bounds[1] + bounds[3]) / 2;
        return !(cx >= ab1[0] - 10 && cx <= ab1[2] + 10 && cy <= ab1[1] + 10 && cy >= ab1[3] - 10);
    }

    // 2. Process Backgrounds & Paths across Pages 2+
    for (var p = 0; p < doc.pathItems.length; p++) {
        var pi = doc.pathItems[p];
        if (pi.parent && pi.parent.typename === "Layer" && pi.parent.name === "Universal Content Safe Areas (Non-Printing)") continue;
        if (!isPastPage1(pi.geometricBounds)) continue;

        var ib = pi.geometricBounds;
        var w = ib[2] - ib[0];
        var h = ib[1] - ib[3];

        if (pi.filled) {
            var lum = getLuminance(pi.fillColor);
            // Full-page dark background
            if (w >= 500 && h >= 650 && lum < 0.35) {
                pi.fillColor = whiteColor;
                if (pi.stroked) pi.stroked = false;
            } else if (lum < 0.35 && !isAccentColor(pi.fillColor)) {
                // Container cards with dark fill
                pi.fillColor = whiteColor;
                if (!pi.stroked) {
                    pi.stroked = true;
                    pi.strokeColor = brandDarkColor;
                    pi.strokeWidth = 1.0;
                }
            }
        }

        // White strokes to Brand Dark Color
        if (pi.stroked && pi.strokeColor) {
            var sLum = getLuminance(pi.strokeColor);
            if (sLum > 0.90 && !isAccentColor(pi.strokeColor)) {
                pi.strokeColor = brandDarkColor;
            }
        }
    }

    // 3. Process Typography (Character-level accuracy)
    for (var t = 0; t < doc.textFrames.length; t++) {
        var tf = doc.textFrames[t];
        if (tf.parent && tf.parent.typename === "Layer" && tf.parent.name === "Universal Content Safe Areas (Non-Printing)") continue;
        if (!isPastPage1(tf.geometricBounds)) continue;

        var tr = tf.textRange;
        for (var ch = 0; ch < tr.characters.length; ch++) {
            var charObj = tr.characters[ch];
            var ca = charObj.characterAttributes;
            var c = ca.fillColor;
            
            // If it's not an accent color and is white/near-white or uncolored
            if (!isAccentColor(c)) {
                var cLum = getLuminance(c);
                if (cLum > 0.85 || !c || c.typename === "NoColor") {
                    ca.fillColor = brandDarkColor;
                }
            }
        }
    }

    return "Dynamic Redesign Completed";
}

runDynamicPrintFriendlyRedesign();
```
