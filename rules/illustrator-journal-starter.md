# Illustrator Journal Starter Guidelines

When `/illustrator-journal-starter` is invoked or when setting up an Illustrator journal/carousel canvas:

- **STRICT MANDATORY RULE — PER-SLIDE REFERENCE PLACEMENT OUTSIDE ARTBOARD**:
  - **If the user provides a link for reference, you HAVE TO PLACE IT OUTSIDE OF THE ARTBOARD ACCORDING TO SLIDE ALWAYS.**
  - When a carousel link (e.g. Instagram carousel, multi-slide link, or collection of reference images) is given:
    - **Slide 1 reference** -> Placed outside Artboard 1 (`Slide_01_ReferenceOutside`, aligned directly above the artboard: `left: abLeft, top: abTop + refH + 80`, scaled to match artboard width `W`).
    - **Slide 2 reference** -> Placed outside Artboard 2 (`Slide_02_ReferenceOutside`, aligned directly above Artboard 2).
    - **Slide 3 reference** -> Placed outside Artboard 3 (`Slide_03_ReferenceOutside`, aligned directly above Artboard 3).
    - **Slide N reference** -> Placed outside Artboard N (`Slide_N_ReferenceOutside`, aligned directly above Artboard N).
  - **Never place only Slide 1** when a multi-slide carousel reference is given. Extract all slides and align each one directly with its matching artboard.

- **Verbatim Text Preservation**:
  - Slide text must appear **100% verbatim**. Never shorten, rewrite, or hallucinate words.

- **Strictly Zero Vectors**:
  - Never generate synthetic vector icons, shapes, logos, or cards. Only place typography and imagery.

- **Continuous Paragraphs with Auto-Size & Hyphenate**:
  - Area Type Options Auto-Size enabled (`adobe_SLOAreaTextDialog` key `1952539754` value 1).
  - Hyphenation always ticked/enabled (`tf.textRange.paragraphAttributes.hyphenation = true`).

- **Master File Save & Memory Invariant**:
  - Save master `.ai` file directly to `~/Desktop/<FileName>.ai` with `pdfCompatible = true; compressed = true;` so macOS Finder previews and Spacebar QuickLook thumbnails always render the actual visual artwork.
  - Never export JPEG previews.
  - Keep the document open and active in Adobe Illustrator.
