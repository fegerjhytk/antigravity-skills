# Antigravity Workspace Configuration & Custom Extensions

Complete backup of custom Skills, MCP Servers, Agent Rules, Plugins, and Sidecars for Antigravity.

Author: Deepanshu Kumar (<deepaanshukumar@gmail.com>)  
GitHub: [@fegerjhytk](https://github.com/fegerjhytk)

---

## Repository Structure

```
.
├── skills/          # Custom agent skills and workflows (11 skills)
├── rules/           # Custom behavioral rules (WhatsApp, Magnific, Downloads)
├── mcp_config.json  # MCP server configurations (Blender, Canva, Instagram, Flow, etc.)
├── mcp-schemas/     # Tool JSON schemas and API definitions for MCP servers
├── plugins/         # Source code for custom and installed plugins
├── sidecars/        # Custom sidecar panel definitions (e.g., Daily Creative Digest)
└── config.json      # Antigravity plugin and system configurations
```

---

## 1. Custom Skills (`skills/`)

- **`after-effects-puppet-animations`**: Prepare and animate Illustrator artwork in Adobe After Effects with flow choreography.
- **`ask-codex`**: Bridge to OpenAI Codex in ChatGPT macOS desktop app for architecture and debugging consultations.
- **`canva-illustrator-uploader`**: Automated optimization of Adobe Illustrator files with live typography sync directly to Canva.
- **`compact-vcard-generator`**: Headless ExtendScript generation of 85x55mm 2-sided visiting cards in Illustrator.
- **`design-starting-point`**: Design system starter workflows and baseline assets.
- **`illustrator-export-whatsapp`**: Native menubar and script exporter for sending Illustrator artboards to WhatsApp contacts.
- **`illustrator-journal-starter`**: Automated setup of editorial journals and multi-page layouts in Adobe Illustrator.
- **`improver`**: Layout and graphic refinement workflows for Illustrator artwork.
- **`instagram-publisher`**: Multi-account Instagram publisher with ratio enforcement and native caption paste injection.
- **`pub-perk-animation`**: Automated 10-second product animation choreography in Adobe After Effects.
- **`recreate-image-in-illustrator`**: Precise image-to-vector reconstruction with live editable text frames.

---

## 2. MCP Servers & Integrations (`mcp_config.json` & `mcp-schemas/`)

- **`blender-mcp`**: Live two-way Blender automation and 3D rendering.
- **`canva`**: Multi-account Canva asset management, background remover, and design generation.
- **`flux-image-gen`**: High-resolution image generation via FLUX.1.
- **`google-flow`**: Cinematic video (Omni 1.1 Flash / Veo) and image (Nano Banana) generation.
- **`instagram`**: Multi-account publishing, Reels, Stories, and Instagram Live streaming.
- **`magnific`**: Context-aware vector icon placement and AI generation for Illustrator.
- **`whatsapp`**: Local WhatsApp messaging and artboard dispatch.
- **`vertex-ai-search`** & **`google-cloud-apikeys`**: Cloud enterprise search and key management.

---

## 3. Custom Agent Rules (`rules/`)

- `fast_download.md`: Headless fast asset acquisition guidelines.
- `illustrator-whatsapp.md`: Strict rules for exporting and sending Illustrator artboards to WhatsApp.
- `magnific.md`: In-place vector placement and smart palette-matching guidelines.
- `whatsapp.md`: Direct contact communication rules.

---

## Restoration on a New Machine

Clone this repository directly into `~/.gemini/config`:

```bash
git clone https://github.com/fegerjhytk/antigravity-skills.git ~/.gemini/config
```
