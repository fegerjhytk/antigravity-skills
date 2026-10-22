# Invariant Rules (`illustrator-editor`)

These rules are strictly non-negotiable whenever editing or updating designs in Adobe Illustrator:

---

## 1. Version Incrementing Rules (After 1 Day of Work or Major Design Change)
- **File Name Versioning Gate**:
  - **Do NOT bump version on every small minor edit during the same working session.**
  - **When to bump version (`_v2`, `_v3`, `_v4`...)**:
    1. **After 1 day of work**: If the document was last modified on a previous calendar day or more than 24 hours ago (`modDate !== today`).
    2. **Or on major design changes**: When there is a major layout overhaul, complete redesign, or when the user explicitly requests a version bump (`--major` / `--bump`).
  - **Same-Day Minor Edits**: For routine copy edits, typo fixes, or small tweaks made during the same day, save in-place directly to the current file (`doc.save()`) to keep file names clean and prevent clutter.
- **Version Suffix Convention**: `_v2`, `_v3`, `_v4`, `_v5`...
  - If the opened file is `Name.ai`, next version is `Name_v2.ai`.
  - If `Name_v2.ai` (or `Name_2.ai`), next version is `Name_v3.ai`.
  - Automatically checks disk to avoid overwriting existing files.
- **Strict Same Location Rule**: The new version **must always be saved in the exact same directory** as the source file.
- **Active Document Invariant**: After saving as a new version, the new file becomes the active document in Illustrator (`app.activeDocument`).

---

## 2. Pasteboard Archiving ("Old Design without Artboard")
- **Preserve the old design on the pasteboard, NEVER on a new artboard**:
  - Before applying any edits to an artboard, the script must duplicate all artwork currently situated on that artboard (text frames, images, shapes, groups).
  - Move the duplicated artwork to the **canvas pasteboard** outside the artboard:
    - Default placement: directly **below** the artboard (`left: abLeft, top: abBottom - 80 pt`).
    - Alternative placement: directly **above** or to the **side** if vertical space is occupied.
  - **Crucially: DO NOT create a new artboard (`without artboard`)**.
    - The active document must maintain its original artboard count and layout.
    - The old design rests purely on the canvas as an un-artboarded group (`[ArtboardName]_v[PrevVersion]_Archive`) for visual comparison and rollback.
  - The archived group can be locked (`group.locked = true`) or tagged so it never interferes with active selection or export.

---

## 3. In-Place Mutation on the Same Artboard
- **Apply all edits on the original artboard**:
  - All requested changes (text updates, image swaps, icon replacements, color/swatch updates) are applied directly to the existing artboard items.
  - **Preserve Unchanged Items**: Do not wipe the artboard. Only modify or replace the elements specified in the brief. All other background elements, branding, or secondary text remain completely untouched.

---

## 4. Typography Invariants (Auto-Size & Hyphenation)
- **Verbatim Copy**: Updated text must match the user's instructions 100% verbatim without hallucination or paraphrasing.
- **Continuous Paragraphs**: Related text must remain in continuous paragraph frames.
- **Auto-Size Type Enabled**: Text frames must have Area Type Options Auto-Size enabled (`adobe_SLOAreaTextDialog` key `1952539754` value 1) so bounding boxes dynamically snap to content lines.
- **Hyphenation Enabled**: Text frames must have hyphenation enabled (`tf.textRange.paragraphAttributes.hyphenation = true`).
- **Overset Zero Tolerance**: Inspect all text frames post-edit; zero clipped characters permitted (`visibleChars === totalChars`).

---

## 5. Keep Documents Open in Memory (Zero Close / Reopen Cycles)
- **Never run `doc.close()` or `app.quit()`**.
- Work directly in the active open document in memory (`app.activeDocument`).
- Save with `pdfCompatible = true; compressed = true;` to guarantee macOS Finder QuickLook previews and file thumbnails display the design artwork instead of a blank PDF warning.
