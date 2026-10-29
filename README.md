# Antigravity Workspace Configuration & Custom Extensions

Complete backup of custom Skills, Third-Party Agent Skills, MCP Servers, Agent Rules, Plugins, and Sidecars for Antigravity.

Author: Deepanshu Kumar (<deepaanshukumar@gmail.com>)  
GitHub: [@fegerjhytk](https://github.com/fegerjhytk)

---

## Repository Structure

```
.
├── skills/              # Custom agent skills and workflows (24 skills)
├── third-party-skills/  # Third-party agent skills & testing suites (63 skills)
├── rules/               # Custom behavioral rules (WhatsApp, Magnific, Illustrator, Downloads)
├── mcp_config.json      # MCP server configurations (Blender, Canva, Instagram, Flow, etc.)
├── mcp-schemas/         # Tool JSON schemas and API definitions for MCP servers
├── plugins/             # Source code for custom and installed plugins
├── sidecars/            # Custom sidecar panel definitions (e.g., Daily Creative Digest, Antigravity Daily Coach)
└── config.json          # Antigravity plugin and system configurations
```

---

## 1. Custom Skills (`skills/`)

- **`after-effects-puppet-animations`**: Prepare and animate Illustrator artwork in Adobe After Effects with flow choreography.
- **`ask-codex`**: Bridge to OpenAI Codex in ChatGPT macOS desktop app for architecture and debugging consultations.
- **`banana-pro-director-30`**: Cinematic image generation and creative direction via Nano Banana Pro 3.0.
- **`canva-illustrator-uploader`**: Automated optimization of Adobe Illustrator files with live typography sync directly to Canva.
- **`character-builder`**: Interactive character bible, character prompt engineering, and visual consistency builder.
- **`cinema-director-v3`**: Cinematic film directing, shot breakdown, prompt choreography, and camera direction.
- **`compact-vcard-generator`**: Headless ExtendScript generation of 85x55mm 2-sided visiting cards in Illustrator.
- **`design-starting-point`**: Design system starter workflows and baseline assets.
- **`illustrator-editor`**: Direct manipulation, layer management, and live editing of Adobe Illustrator artboards.
- **`vector-first-aid-illustrator`**: Automated cleanup and repair of vector artwork in Adobe Illustrator (removes stray points, redundant clipping masks, unneeded paths).
- **`whatsapp`**: Unified WhatsApp master skill for zero-friction messaging, media dispatch (defaulting to Vandana Kesan `9958544123`), 300 PPI Illustrator artboard export & dual delivery, and Design Drop file ingestion.
- **`illustrator-journal-starter`**: Automated setup of editorial journals and multi-page layouts in Adobe Illustrator with auto-sizing and hyphenation.
- **`improver`**: Layout and graphic refinement workflows for Illustrator artwork.
- **`instagram-publisher`**: Multi-account Instagram publisher with ratio enforcement and native caption paste injection.
- **`pub-perk-animation`**: Automated 10-second product animation choreography in Adobe After Effects.
- **`recreate-image-in-illustrator`**: Precise image-to-vector reconstruction with live editable text frames.
- **`story-bible-builder`**: World-building, lore management, and cinematic story bible generation.

- **`illustrator-print-friendly-redesign`**: Automatically redesigns multi-page presentations or handbooks to be print-friendly for any color palette.
- **`klm-design-skill`**: Corporate KLM & Air France presentations, wayfinding, fare options, and automated layouts in Adobe Illustrator.
- **`manual-maker`**: Creates professional multi-page product instruction manuals and automated layouts in Adobe Illustrator.
- **`powerpoint-image-sync`**: Automatically places images from any specified folder onto sequenced blank PowerPoint slides.
- **`quotation-maker`**: Creates pixel-perfect commercial design & video service quotations and invoices in PDF format.
- **`realistic-image-prompts`**: Create generation-ready prompts for photographic, natural-looking human portraits.
- **`zigma-commercial-video-production`**: 9:16 mobile commercial product videos in After Effects with 3D callout badges, wave buoyancy, and Foley sound.
- **`zigma-start-opener-video`**: ExtendScript workflows, timeline comp builders, and opener choreography for Zigma product commercial videos.
---

## 2. Third-Party Agent Skills (`third-party-skills/`)

A library of 63 specialized developer, architecture, security, and testing skills:
- **Frameworks & Languages**: `nextjs-app-router-patterns`, `nextjs-best-practices`, `react-best-practices`, `react-patterns`, `typescript-expert`, `javascript-pro`, `nodejs-best-practices`, `shadcn`, `tailwind-patterns`, `build-ui`.
- **AI & LLM Architecture**: `ai-agents-architect`, `agent-evaluation`, `agent-evaluation-reporting`, `agent-memory-systems`, `agent-harness-fault-injection`, `langfuse`, `langgraph`, `llm-app-patterns`, `llm-evaluation`, `prompt-caching`, `prompt-engineering`, `rag-engineer`, `rag-implementation`, `context-window-management`.
- **Testing & QA**: `e2e-testing-patterns`, `playwright-skill`, `browser-automation`, `webapp-testing`, `test-driven-development`, `test-fixing`, `testing-patterns`, `python-testing-patterns`, `k6-load-testing`, `api-contract-testing`.
- **Security & Penetration Testing**: `security-auditor`, `threat-modeling-expert`, `vulnerability-scanner`, `web-security-testing`, `api-security-testing`, `burp-suite-testing`, `cloud-penetration-testing`, `ethical-hacking-methodology`, `linux-privilege-escalation`, `sast-configuration`, `top-web-vulnerabilities`, `skill-security-audit`.
- **Auditing & Accessibility**: `accessibility-compliance-accessibility-audit`, `ui-a11y`, `screen-reader-testing`, `seo-audit`, `code-review-checklist`, `concise-planning`, `form-cro`, `lint-and-validate`, `systematic-debugging`.
- **Tooling & MCP**: `mcp-builder`, `mcp-tool-developer`, `ci-cd-and-automation`, `git-pushing`.

---

## 3. MCP Servers & Integrations (`mcp_config.json` & `mcp-schemas/`)

- **`blender-mcp`**: Live two-way Blender automation and 3D rendering.
- **`canva`**: Multi-account Canva asset management, background remover, and design generation.
- **`flux-image-gen`**: High-resolution image generation via FLUX.1.
- **`google-flow`**: Cinematic video (Omni 1.1 Flash / Veo) and image (Nano Banana) generation.
- **`instagram`**: Multi-account publishing, Reels, Stories, and Instagram Live streaming.
- **`magnific`**: Context-aware vector icon placement and AI generation for Illustrator.
- **`whatsapp`**: Local WhatsApp messaging and artboard dispatch.
- **`vertex-ai-search`** & **`google-cloud-apikeys`**: Cloud enterprise search and key management.

---

## 4. Custom Agent Rules (`rules/`)

- `fast_download.md`: Headless fast asset acquisition guidelines.
- `illustrator-editor.md`: Safe in-place editing workflows for open Illustrator documents.
- `illustrator-journal-starter.md`: Rules for editorial journal setup and native auto-size controls.
- `illustrator-whatsapp.md`: Strict rules for exporting and sending Illustrator artboards to WhatsApp.
- `magnific.md`: In-place vector placement and smart palette-matching guidelines.
- `whatsapp.md`: Direct contact communication rules.

---

## Restoration on a New Machine

Clone this repository directly into `~/.gemini/config`:

```bash
git clone https://github.com/fegerjhytk/antigravity-skills.git ~/.gemini/config
```
