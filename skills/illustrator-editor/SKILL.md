---
name: illustrator-editor
description: Edits, updates, or replaces elements (text, images, icons, colors, layout) in the active Adobe Illustrator document. Enforces automatic incremental versioning (_v2, _v3, _v4...) in the same directory, duplicates the complete original design to the pasteboard without creating a new artboard, applies edits in-place on the same artboard, preserves Area Type Auto-Size and hyphenation, and keeps documents open in memory.
version: 1.0.0
triggers:
  - "edit illustrator"
  - "illustrator editor"
  - "change in illustrator"
  - "update illustrator design"
  - "edit text in illustrator"
  - "replace image in illustrator"
  - "bump version in illustrator"
  - "modify open illustrator file"
---

# Illustrator In-Place Editor Skill

## 1. Skill Philosophy & Non-Negotiable Invariants

This skill performs precision edits on active Adobe Illustrator master documents while protecting existing design history and workspace integrity.

Read the mandatory design invariants before executing:
[invariants.md](./references/invariants.md)

### Strict Invariants Summary:

1. **Version Bumping Rules (After 1 Day of Work or Major Design Change)**:
   - **Do NOT bump version on every small minor edit during the same session.**
   - **When to bump version (`_v2`, `_v3`, `_v4`...)**:
     1. **After 1 day of work**: If the file was last modified on a previous calendar day or more than 24 hours ago (`modDate !== today`).
     2. **Or on major design changes**: When there is a major layout overhaul, complete redesign, or when explicitly requested (`--major` / `--bump`).
   - **Same-Day Minor Edits**: Routine copy edits, typo fixes, or minor tweaks made during the same day save directly in-place to the existing file (`doc.save()`), keeping file names clean.
   - **Strict Same Location Rule**: Whenever a version bump occurs, the new file (`_v2`, `_v3`...) is **always saved in the exact same directory** as the source file.
   - The newly saved file remains the active open document in Adobe Illustrator.

2. **Pasteboard Archiving ("Old Design Without Artboard")**:
   - **Crucially: NEVER create a new artboard for backups.**
   - Before applying edits to an artboard, the complete original design (text, images, shapes, groups) situated on that artboard is duplicated.
   - The duplicate group is moved to the **canvas pasteboard** outside the artboard (directly below the artboard: `left: abLeft, top: abBottom - 80 pt`).
   - The document's active artboard count remains unchanged, leaving the clean, single artboard ready for export while the previous iteration rests alongside on the canvas for visual cross-checking.

3. **In-Place Mutation on the Same Artboard**:
   - Apply edits directly to the existing elements on the artboard.
   - **Preserve Unchanged Items**: Do not wipe or clear the canvas. Only alter or replace the specific copy, imagery, icons, or swatches requested by the user.

4. **Typography & Area Type Auto-Size**:
   - Text changes must be **100% verbatim**.
   - Modified text frames must have native **Auto Size** applied (`Type > Area Type Options... > [✔] Auto Size`) via action key `1952539754` value 1.
   - **Hyphenation** must always be enabled (`tf.textRange.paragraphAttributes.hyphenation = true`).
   - Zero tolerance for overset text (`visibleChars === totalChars`).

5. **Keep Documents Open in Memory (Zero Closing / Reopening Cycles)**:
   - **Never run `doc.close()` or `app.quit()`**.
   - Work directly in the active open document in memory (`app.activeDocument`).
   - Save with `pdfCompatible = true; compressed = true;` to ensure macOS Finder thumbnails and Spacebar QuickLook previews render the actual artwork cleanly.

---

## 2. Ultra-Fast Shorthand Syntax (Instant Execution)

You can use minimal shorthand commands in chat or CLI:

### 1. Arrow Find-and-Replace (`"Old" -> "New"`)
```text
/illustrator-editor "Zoom in" -> "Take a closer look"
```

### 2. Slide Number Shorthand (`1: "Text"`, `2: "Text"`)
```text
/illustrator-editor
1: "New Slide 1 Headline"
2: "New Slide 2 Headline"
```

### 3. Image Swap Shorthand (`1 img: path`)
```text
/illustrator-editor 2 img: ~/Downloads/dubai_skyline.png
```

### 4. Combined Multi-Slide Edit in 3 Lines
```text
/illustrator-editor
1: "Live Above the Clouds"
2 img: ~/Downloads/render_interior.jpg
"99 Lakhs" -> "1.10 Cr"
```

---

## 3. CLI Runner & Execution Protocol

Run `scripts/run_illustrator_edit.js` to execute edits on the active document:

### A. Quick Text Replacement
```bash
node ~/.gemini/config/skills/illustrator-editor/scripts/run_illustrator_edit.js \
  --brief "replace 'Old Headline' with 'New Verbatim Headline'"
```

### B. Structured Edits via JSON
```bash
cat << 'EOF' > /tmp/edits.json
[
  {
    "type": "set_text",
    "target": "Slide_01_Headline",
    "text": "Updated Verbatim Copy"
  },
  {
    "type": "replace_image",
    "target": "Slide_01_Photo",
    "newPath": "/Users/admin/Downloads/new_photo.jpg"
  }
]
EOF

node ~/.gemini/config/skills/illustrator-editor/scripts/run_illustrator_edit.js \
  --edits-file /tmp/edits.json
```

### C. Specific Artboard & Custom Pasteboard Offset
```bash
node ~/.gemini/config/skills/illustrator-editor/scripts/run_illustrator_edit.js \
  --artboard "Slide_01" \
  --pos "below" \
  --brief "set text: 'New Copy Here'"
```

---

## 3. Post-Execution Verification Checklist

1. **Version Verified**: Confirmed file saved as `_v[N+1].ai` in the exact source directory.
2. **Pasteboard Backup Verified**: Confirmed original design exists on the pasteboard outside the artboard with NO extra artboards added.
3. **Edits Verified**: Confirmed requested copy, images, or icons are modified on the active artboard.
4. **Overset Text Verified**: Inspected all text frames (`visibleChars === totalChars`).
5. **Open Session**: Left active in Adobe Illustrator ready for user inspection.
