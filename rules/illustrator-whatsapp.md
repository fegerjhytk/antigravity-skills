# Illustrator & WhatsApp Automation Guidelines

When the user invokes `/whatsapp [Name]` or says "export to [Name]":
- Treat `[Name]` as the recipient and start immediately without asking redundant confirmation.
- **Default Recipient**: If no recipient is specified, default to **Vandana Kesan** (`9958544123`).
- **Default Format**: Always export as **JPEG** (`jpg`) at 300 PPI unless the user explicitly specifies another format (e.g. `PNG`, `PDF`).
- **Dual Upload Delivery**: Always send the files to the recipient in **BOTH formats**:
  1. **Normal image** (in-chat image preview, clean without document or file name captions).
  2. **Doc format** (uncompressed WhatsApp document format preserving full 300 PPI print quality).
- Default to exporting all artboards separately at 300 PPI matching `Image Export.jsx`.
- Follow destination folder logic from `Image Export.jsx` (`ImageExport_settings.json` custom path, or `<DocPath>/Output/`, or fallback to Desktop).
- Resolve the contact from `scripts/contacts.json`. If the person is new, ask for their phone number once and save it with `add_contact.js`.
- Execute:
  ```bash
  node C:/Users/DEEP/.gemini/config/skills/whatsapp/scripts/run_export_and_send.js --to "[Name]"
  ```
- Always provide clickable markdown links to the exported output folder and sent images.
