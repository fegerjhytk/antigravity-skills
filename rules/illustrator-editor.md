# Illustrator In-Place Editor Guidelines

When the user asks to edit, update, change text, swap images, or modify an open Illustrator document, or invokes `/illustrator-editor`:

- **VERSION INCREMENTING GATES (AFTER 1 DAY OF WORK OR MAJOR DESIGN CHANGE)**:
  - **Do NOT bump version on every small minor edit during the same working session.**
  - **When to bump version (`_v2`, `_v3`, `_v4`...)**:
    1. **After 1 day of work**: If the document was last modified on a previous calendar day or > 24 hours ago.
    2. **Or on major design changes**: When there is a major layout overhaul, complete redesign, or when explicitly requested (`--major` / `--bump`).
  - **Same-Day Minor Edits**: Save in-place directly to the current file (`doc.save()`), keeping file names clean.
  - **Strict Same Location Rule**: Whenever a version bump occurs, the new file is **always saved in the exact same directory** as the source file.
  - The newly saved file becomes the active document in Illustrator.

- **STRICT PASTEBOARD ARCHIVING (WITHOUT ARTBOARD)**:
  - **Never create a new artboard for backups.**
  - Duplicate the entire original design of the artboard being modified.
  - Move the duplicated design onto the canvas pasteboard outside the artboard (directly below the artboard: `left: abLeft, top: abBottom - 80 pt`).
  - Group and lock the backup so it never interferes with the active artboard or export.

- **IN-PLACE EDITS ON THE SAME ARTBOARD**:
  - Apply all text, image, icon, and color edits directly on the active artboard in-place.
  - Preserve all unedited elements, layers, and layout styling.

- **TYPOGRAPHY & OVERSET INTEGRITY**:
  - All text must be **100% verbatim**.
  - Keep native Area Type Options Auto-Size enabled (`adobe_SLOAreaTextDialog` key `1952539754` value 1).
  - Always tick/enable hyphenation (`tf.textRange.paragraphAttributes.hyphenation = true`).
  - Verify zero overset text post-edit (`visibleChars === totalChars`).

- **MEMORY INVARIANT**:
  - Never close files or quit Illustrator (`doc.close()`, `app.quit()` are forbidden).
  - Save with `pdfCompatible = true; compressed = true;` so macOS Finder previews and Spacebar QuickLook thumbnails always render the actual visual artwork.
