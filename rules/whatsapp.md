# WhatsApp Guidelines

When using WhatsApp messaging or the unified WhatsApp skill:
- **Default Recipient**: Always default to **Vandana Kesan** (`9958544123`, backup `9891358426`) unless another recipient is explicitly named.
- **Zero-Friction Rule**: When the user says "send this", "whatsapp this", or uses shortcuts (`wa`, `msg`), immediately dispatch without asking repetitive confirmation questions.
- **Auto-Retry & Fallback**: If sending to the primary number fails, automatically retry the secondary backup number (`9891358426`).
- **Illustrator & Media**: Artboard exports and media files are dispatched via the unified skill scripts (`quick_send.js`, `run_export_and_send.js`).
