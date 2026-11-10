---
name: compact-vcard-generator
description: Programmatically sets up an unflattened, 2-sided 85x55mm compact visiting card in Adobe Illustrator using headless ExtendScript. Reads strict single-contact credentials from local downloads, embeds desktop logos, enforces clean in-place vector geometry with a single phone icon, and saves master .ai to Desktop without raster rendering.
version: 1.0.0
triggers:
  - "create compact vcard"
  - "generate compact visiting card"
  - "make compact business card"
  - "compact card template"
  - "build visiting card in illustrator"
permissions:
  allow:
    - "read_file(~/Downloads/compact_content.txt)"
    - "read_file(~/Desktop/*)"
    - "write_file(~/Desktop/Compact_VCard_*.ai)"
    - "command(osascript *)"
    - "command(open -a 'Adobe Illustrator' *)"
---

# Compact Visiting Card Generator Skill

## 1. Skill Overview & Philosophy
This skill acts as a central command orchestration layer between local data files and Adobe Illustrator.
- **Headless & Programmatic**: Never use raw GUI mouse simulation, canvas dragging, or screen clicking. All setup is conducted via native ExtendScript (`.jsx`).
- **In-Place Stability**: Avoid repeated file closing/reopening loops. Keep the document open in memory if foreground inspection is requested, or save clean without canvas wiping.
- **No Export Clutter**: Strictly suppress all raster renders (no PNG, JPG, or PDF output); save only the unflattened `.ai` master.

---

## 2. Ingestion & Input Verification

### Required Assets
1. **Copy File**: `~/Downloads/compact_content.txt`
   - Format:
     ```text
     NAME: [Single Contact Name]
     PHONE: [Single Contact Number]
     COMPANY: [Company Name]
     ADDRESS: [Full Street / Industrial Address]
     ```
   - **Immutable Content Constraint**: Use strictly 1 person name and 1 phone number. Never rephrase, add secondary placeholders, or hallucinate credentials not present in the input file.

2. **Logo File**: Directly from `~/Desktop/`
   - Searches for: `~/Desktop/logo.png`, `~/Desktop/logo.ai`, or `~/Desktop/logo.svg`.

---

## 3. Visual & Geometric Specifications

- **Dimensions**: 85 × 55 mm Landscape, 2 Artboards (`Card_Front` and `Card_Back`).
- **Color Mode**: Force CMYK.
- **Swatches**:
  - `Brand Red`: `C:0, M:95, Y:90, K:0`
  - `Dark Charcoal`: `C:0, M:0, Y:0, K:95`
  - `Pure White`: `C:0, M:0, Y:0, K:0`
  - `Divider Gray`: `C:0, M:0, Y:0, K:25`

### Artboard Structure
* **Artboard 1 (`Card_Front` - White Theme)**:
  - Full white background (85 × 55 mm).
  - **Left Details Zone**:
    - `NAME` in bold Dark Charcoal (approx 11pt).
    - Red Accent Bar (8 × 1 mm) directly below the name.
    - **Single Phone Icon**: Exactly one circular red badge (4.5 × 4.5 mm) with the phone number placed next to it.
    - `ADDRESS` text frame placed cleanly beneath the phone row in Dark Charcoal (approx 6–6.5pt).
  - **Center Divider**: Vertical dividing line (`0.3 mm` stroke, `K:25`) separating credentials from branding.
  - **Right Branding Zone**:
    - Embedded desktop logo scaled proportionally.
    - `COMPANY` text frame in Brand Red.

* **Artboard 2 (`Card_Back` - Solid Red Theme)**:
  - Solid Brand Red full-bleed background (85 × 55 mm).
  - Center-aligned white logo variant.
  - Centered `COMPANY` text frame in Pure White.

---

## 4. Execution Workflow

When this skill is triggered:
1. Scan `~/Downloads/compact_content.txt` and extract keys: `NAME`, `PHONE`, `COMPANY`, `ADDRESS`.
2. Identify brand mark on `~/Desktop/`.
3. Synthesize or use the `.jsx` runner script ([generate_compact_vcard.jsx](./scripts/generate_compact_vcard.jsx)) containing the embedded parameters below.
4. Execute via the macOS terminal using:
   ```bash
   osascript -e 'tell application "Adobe Illustrator" to do javascript (POSIX file "/Users/admin/.gemini/config/skills/compact-vcard-generator/scripts/generate_compact_vcard.jsx")'
   ```
5. Save the unflattened document directly to:
   `~/Desktop/Compact_VCard_[NAME].ai`

---

## 5. Automated ExtendScript Generator Template

```javascript
#target illustrator

function resolveLocal(subPath) {
    var home = Folder.userData.parent.parent.fsName;
    return new File(home + subPath);
}

// 1. Ingest Data
var contentFile = resolveLocal("/Downloads/compact_content.txt");
if (!contentFile.exists) {
    throw new Error("Missing ~/Downloads/compact_content.txt");
}

contentFile.open("r");
var cardData = {};
while (!contentFile.eof) {
    var line = contentFile.readln();
    var idx = line.indexOf(":");
    if (idx !== -1) {
        var k = line.substring(0, idx).replace(/^\s+|\s+$/g, "");
        var v = line.substring(idx + 1).replace(/^\s+|\s+$/g, "");
        cardData[k] = v;
    }
}
contentFile.close();

var personName = cardData.NAME || "Name";
var phoneNumber = cardData.PHONE || "";
var companyName = cardData.COMPANY || "COMPANY";
var fullAddress = cardData.ADDRESS || "";

// 2. Discover Desktop Logo
var logoFile = resolveLocal("/Desktop/logo.png");
if (!logoFile.exists) logoFile = resolveLocal("/Desktop/logo.ai");
if (!logoFile.exists) logoFile = resolveLocal("/Desktop/logo.svg");

// 3. Document Setup (85x55 mm, 2 Artboards, CMYK)
var mm = 2.834645;
var doc = app.documents.add(DocumentColorSpace.CMYK, 85 * mm, 55 * mm, 2);
doc.artboards[0].name = "Card_Front";
doc.artboards[1].name = "Card_Back";

// Colors
var cRed = new CMYKColor(); cRed.cyan = 0; cRed.magenta = 95; cRed.yellow = 90; cRed.black = 0;
var cDark = new CMYKColor(); cDark.cyan = 0; cDark.magenta = 0; cDark.yellow = 0; cDark.black = 95;
var cWhite = new CMYKColor(); cWhite.cyan = 0; cWhite.magenta = 0; cWhite.yellow = 0; cWhite.black = 0;
var cGray = new CMYKColor(); cGray.cyan = 0; cGray.magenta = 0; cGray.yellow = 0; cGray.black = 25;

// === ARTBOARD 1 (FRONT) ===
var bgFront = doc.pathItems.rectangle(55 * mm, 0, 85 * mm, 55 * mm);
bgFront.fillColor = cWhite;
bgFront.stroked = false;

// Name & Accent Bar
var tfName = doc.textFrames.add();
tfName.contents = personName;
tfName.top = 43 * mm; tfName.left = 7 * mm;
tfName.textRange.characterAttributes.size = 11;
tfName.textRange.characterAttributes.fillColor = cDark;

var bar = doc.pathItems.rectangle(37 * mm, 7 * mm, 8 * mm, 1 * mm);
bar.fillColor = cRed; bar.stroked = false;

// Single Phone Icon Badge + Number
var phoneBadge = doc.pathItems.ellipse(31.5 * mm, 7 * mm, 4.5 * mm, 4.5 * mm);
phoneBadge.fillColor = cRed; phoneBadge.stroked = false;

var tfPhone = doc.textFrames.add();
tfPhone.contents = phoneNumber;
tfPhone.top = 31 * mm; tfPhone.left = 13.5 * mm;
tfPhone.textRange.characterAttributes.size = 8;
tfPhone.textRange.characterAttributes.fillColor = cDark;

// Address
var tfAddress = doc.textFrames.add();
tfAddress.contents = fullAddress;
tfAddress.top = 22 * mm; tfAddress.left = 7 * mm;
tfAddress.textRange.characterAttributes.size = 6;
tfAddress.textRange.characterAttributes.fillColor = cDark;

// Center Divider
var divider = doc.pathItems.rectangle(46 * mm, 44 * mm, 0.3 * mm, 37 * mm);
divider.fillColor = cGray; divider.stroked = false;

// Front Logo & Company
if (logoFile.exists) {
    var frontLogo = doc.placedItems.add();
    frontLogo.file = logoFile;
    frontLogo.top = 44 * mm; frontLogo.left = 49 * mm;
    frontLogo.width = 18 * mm; frontLogo.height = 18 * mm;
    try { frontLogo.embed(); } catch(e) {}
}

var tfCompFront = doc.textFrames.add();
tfCompFront.contents = companyName;
tfCompFront.top = 22 * mm; tfCompFront.left = 47 * mm;
tfCompFront.textRange.characterAttributes.size = 8.5;
tfCompFront.textRange.characterAttributes.fillColor = cRed;

// === ARTBOARD 2 (BACK) ===
var xOff = 105 * mm;
var bgBack = doc.pathItems.rectangle(55 * mm, xOff, 85 * mm, 55 * mm);
bgBack.fillColor = cRed; bgBack.stroked = false;

if (logoFile.exists) {
    var backLogo = doc.placedItems.add();
    backLogo.file = logoFile;
    backLogo.top = 42 * mm; backLogo.left = xOff + (33.5 * mm);
    backLogo.width = 18 * mm; backLogo.height = 18 * mm;
    try { backLogo.embed(); } catch(e) {}
}

var tfCompBack = doc.textFrames.add();
tfCompBack.contents = companyName;
tfCompBack.top = 20 * mm; tfCompBack.left = xOff + (18 * mm);
tfCompBack.textRange.characterAttributes.size = 13;
tfCompBack.textRange.characterAttributes.fillColor = cWhite;

// Save Unflattened .AI directly to Desktop
var safeName = personName.replace(/\s+/g, "_");
var saveTarget = resolveLocal("/Desktop/Compact_VCard_" + safeName + ".ai");
doc.saveAs(saveTarget, new IllustratorSaveOptions());
```

---

### How to Trigger in Antigravity
Once saved, invoke it at any time in the Antigravity prompt with:
> `/goal create compact vcard` or `/compact-vcard-generator`
