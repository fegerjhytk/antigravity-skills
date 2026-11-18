# Antigravity Workspace Configuration & Custom Extensions

Complete backup and master repository of custom Skills, Third-Party Agent Skills, MCP Servers, Agent Rules, Plugins, and Sidecars for Google Antigravity.

Author: Deepanshu Kumar (<deepaanshukumar@gmail.com>)  
GitHub: [@fegerjhytk](https://github.com/fegerjhytk)

---

## Repository Structure

```
.
├── skills/              # Custom agent skills and workflows (67 skills)
├── third-party-skills/  # Third-party agent skills & testing suites (63 skills)
├── rules/               # Custom behavioral rules (WhatsApp, Magnific, Codex, Brand Engine, etc.)
├── mcp_config.json      # MCP server configurations (Blender, Canva, Instagram, Flow, Vercel, Brand Engine, etc.)
├── mcp-schemas/         # Tool JSON schemas and API definitions for MCP servers
├── plugins/             # Source code for custom and installed plugins
├── sidecars/            # Custom sidecar panel definitions (e.g., Daily Creative Digest, Antigravity Daily Coach)
└── config.json          # Antigravity plugin and system configurations
```

---

## 1. Custom Skills (`skills/` — 67 Skills)

### 🎬 Kinetic Video, Motion & Animation
- **`ae-comp-to-gif`**: Converts Adobe After Effects compositions to butter-smooth, non-lagging GIFs with automatic framerate harmonic selection (50/25/20 FPS), subcomp duration synchronization, seamless loop protection, two-pass differential palette optimization, and dual master/web deliverable generation.
- **`ae-motion-clone`**: Reference-driven motion cloning engine for Adobe After Effects. Extracts animation choreography and physical trajectories (cascade drop, aerodynamic air wobble, overshoot bounce, infinite repeating carousel scroll, elastic pop, stagger slide) from reference videos or web URLs (Behance, YouTube, Loom, MP4, GIF) and applies them directly with semantic layer filtering.
- **`after-effects-puppet-animations`**: Prepare and animate Illustrator artwork in After Effects with ordered reading flow, complete visible-artwork coverage, intact complex appearances, and linked AI/AEP pairing.
- **`audio-video-sync-workflow`**: End-to-end audio-to-video synchronization pipeline for animated videos, kinetic typography, lyric reels, and music visualizers using HyperFrames, GSAP, Whisper, Demucs, and Lemo-Opuscar styles.
- **`faceless-shorts`**: Automated faceless short-form video generation pipeline with voiceovers, animated captions, and kinetic motion.
- **`flow-cinematic-animation-pipeline`**: Directorial orchestration of Google Flow (Omni / Veo / Nano Banana) for cinematic animations, shot design, and aspect ratio controls.
- **`hyperframes`**: Core skill for building, animating, and rendering web-native video via HyperFrames (HTML/CSS/JS rendered directly to video).
- **`hyperframes-cli`**: HyperFrames command-line interface for scaffolding, checking frames, editing timelines, previewing, and headless rendering.
- **`hyperframes-registry`**: Curated library of 450+ ready-made HyperFrames components, transitions, kinetic typography skins, camera moves, and overlays.
- **`improve-animations`**: Animation performance and kinetic physics skill focusing on GSAP ScrollTrigger, Lenis smooth scrolling, 60fps GPU transforms, and reduced motion safety.
- **`lemo-opuscar`**: Direct and produce short films in code using curated styles (Impasto Oil Painting, Watercolor Brush, Ukiyo-e, Satellite Briefing, Exploded Teardown) from real archives, CAD, or satellite scans.
- **`media-use`**: Complete media asset acquisition and processing pipeline for HyperFrames (music, SFX, voiceovers, background removal, dither, audio ducking, and transcripts).
- **`pub-perk-animation`**: Automated 10-second product animation choreography in Adobe After Effects.
- **`remotion-to-hyperframes`**: Frame-by-frame migration and porting engine from Remotion, Motion Canvas, Lottie, Three.js, and p5.js into HyperFrames.
- **`reverse-any-video`**: Reconstructs any video file (motion graphics, talking heads, live action, AI footage) into an editable HyperFrames project checked frame by frame against the original.
- **`slideshow`**: HyperFrames interactive slideshows and live presenter decks with fragment reveals, branching hotspots, and speaker notes.
- **`style-sampling`**: Produce new episodes in proven video styles (Collage Explainer, Finance Explainer, Animated Science Explainer, 3D Brand Explainer, 3D True Crime).
- **`zigma-commercial-video-production`**: 9:16 mobile commercial product videos in After Effects with 3D callout badges, wave buoyancy, and Foley sound.
- **`zigma-start-opener-video`**: ExtendScript workflows, timeline comp builders, and opener choreography for Zigma product commercial videos.

### 🎨 Design Automation, QC & Creative Direction
- **`anti-sameness-branding`**: Autonomous brand strategy and visual identity design breaking category convergence ("sea of sameness") using Mirai Matcha methodology—anti-cliche filtering, pure typographic wordmarks, decoupled graphic seals, and tactile material contrast.
- **`autonomous-ad-designer`**: Autonomous end-to-end ad designer that takes content and reference images, builds production Illustrator creatives, consults OpenAI Codex for design critique, and applies luxury effects.
- **`banana-pro-director-30`**: Nano Banana 2.1 scene plates, theatrical lighting, atmospheric perspective, optical depth, and prompt engineering.
- **`canva-illustrator-uploader`**: Headless Illustrator-to-Canva pipeline using Canva_Optimizer_v2, live typography manifest extraction, zero text loss verification, and native .ai upload.
- **`character-builder`**: Canonical face locks, neutral gray backdrop plates, outfit builders, and 3-panel/6-panel character turnarounds for visual consistency.
- **`cinema-director-v3`**: Cinematic film directing with locked 16-slot prompt spine: shot header, lens locks, camera motion, timecoded action, physics, and acting.
- **`compact-vcard-generator`**: Headless ExtendScript generation of 85x55mm 2-sided visiting cards in Illustrator.
- **`design-automation`**: Universal multi-modal Adobe Illustrator, Photoshop Mars Premedia, and After Effects automation engine. Controls menu tabs, subject cutouts, 3D spatial manifests, and bulk variable CSV generation.
- **`design-qc-visual-diff`**: Quality Control (QC) & Visual Difference Comparison tool for Illustrator (.ai) and design decks. Audits swatches vs hex labels, typography, typos, and generates side-by-side split-screen dashboards with on-canvas callout pins.
- **`design-starting-point`**: Design system starter workflows and baseline vector assets.
- **`figma`**: Bring Figma designs into HyperFrames videos (rendered assets, brand tokens, components, reconstructed motion states, shaders).
- **`illustrator-editor`**: Direct manipulation, layer management, and live editing of Adobe Illustrator artboards.
- **`illustrator-journal-starter`**: Automated setup of editorial journals and multi-page layouts in Adobe Illustrator with auto-sizing and hyphenation.
- **`illustrator-print-friendly-redesign`**: Automatically redesigns multi-page presentations or handbooks to be print-friendly for any color palette.
- **`illustrator-to-powerpoint`**: Extracts Illustrator artwork and rebuilds it as native, fully editable Microsoft PowerPoint (.pptx) objects (shapes, text boxes, crops, formatting).
- **`improver`**: Layout and graphic refinement workflows for Illustrator artwork.
- **`powerpoint-image-sync`**: Automatically places images from any specified folder onto sequenced blank PowerPoint slides using Picture Fill.
- **`pub-perk-resizes`**: Audit or produce the static Pub Perks campaign placements from an approved Illustrator master using the established 23-size set, folder structure, naming, QR rules, and print and JPEG exports.
- **`realistic-image-prompts`**: Generation-ready prompts for photographic, natural-looking human portraits with authentic lens optics (35mm/85mm) and natural skin subsurface scattering.
- **`recreate-image-in-illustrator`**: Precise image-to-vector reconstruction with live editable text frames and unchanged copy.
- **`story-bible-builder`**: World-building, lore management, and cinematic story bible generation.
- **`vector-first-aid-illustrator`**: Automated cleanup and repair of vector artwork in Illustrator (removes stray points, redundant clipping masks, unneeded paths).

### 📑 Print Publishing, InDesign & Cross-Document Preflight
- **`excel-doc-crosscheck`**: Extracts cell text and modern threaded comments (`threadedComment*.xml`) from master Excel (.xlsx) files, cross-checks table data against open working documents (Illustrator, InDesign, CSV, MD), and enforces human-in-the-loop approval.
- **`indesign-batch-export`**: High-performance headless InDesign batch export engine. Preflights missing links, fonts, overset text, and exports to Print PDF, IDML, JPG, PNG, and Interactive PDF with single-page splitting.
- **`indesign-doc-diff`**: Deep document comparison, typography extraction, table auditing, and preflight inspection for Adobe InDesign (.indd) files.
- **`klm-aggrea-xlsx-to-indesign`**: KLM & Air France Aggregator XLSX to InDesign batch publishing and 100% bi-directional QA audit engine. Generates multi-company documents and print-ready PDFs.
- **`klm-aggregator-xlsx-to-indesign`**: Portable symlink to `klm-aggrea-xlsx-to-indesign`.
- **`xlsx-indesign-batch-publisher`**: Portable symlink to `klm-aggrea-xlsx-to-indesign`.
- **`klm-design-skill`**: Corporate KLM & Air France presentations, wayfinding, fare options, and automated layouts in Adobe Illustrator.
- **`manual-maker`**: Creates professional multi-page product instruction manuals and automated layouts in Adobe Illustrator.

### 🌐 Frontend, Web Design & Publishing
- **`antigravity-design-expert`**: Production UI/UX engineering for responsive web interfaces with strong typography, spatial depth, kinetic animation (GSAP / Lenis), and Bento grids.
- **`antigravity-master-prompt`**: Jack Roberts\' Antigravity Master Prompt & $10K Website Framework. Enforces Protocol Zero, data-first architecture, and autonomous self-annealing repair loops.
- **`antigravity-quick-portfolio`**: Rapid 15-minute portfolio generation and Google Cloud Run deployment workflow.
- **`frontend-design`**: Production-grade frontend design engineering enforcing structured design tokens, component hierarchy, and responsive layouts.
- **`gamma-presentation`**: Generates visual web presentations, interactive pitch decks, and executive documents directly from AI prompts using the Gamma layout system.
- **`improve-ui`**: Systematic UI & layout audit skill to detect horizontal blowout, contrast violations, broken images, and missing responsive states.
- **`instant-publish`**: One-click deployment skill for Vercel and Google Cloud Run. Validates builds, synchronizes environment variables, and deploys live web apps.
- **`web-designer`**: Portfolio web design blueprint enforcing typography, responsive bento grids, and kinetic scroll motion.

### 🤖 Agent Development, Coaching & Consultations
- **`antigravity-daily-coach`**: Daily briefings on Google Antigravity updates, speed hacks, latency reductions, and productivity workflows.
- **`ask-codex`**: Autonomous bridge to OpenAI Codex in ChatGPT desktop app for programming assistance, architecture reviews, and debugging consultations.
- **`awesome-claude-skills`**: Curated skill engineering patterns implementing progressive disclosure, modular blueprints, and context-efficient tool invocation.
- **`first-client-playbook`**: High-ticket client onboarding, rapid scope validation, proposal structures, and rapid Antigravity delivery cycles.
- **`jack-mcp-config`**: MCP configuration guide for linking Antigravity to external knowledge engines (NotebookLM), workflow tools (n8n), and live databases.
- **`quotation-maker`**: Commercial design & video service quotations and invoices in PDF format.
- **`reverse-engineer-anything`**: Deep reverse engineering of software architecture, APIs, workflows, and media systems.

### 📱 Social Media & Communication
- **`instagram-publisher`**: Multi-account Instagram publisher with ratio enforcement, native Lexical paste injection, and Story/Reel scheduling.
- **`whatsapp`**: Unified WhatsApp master skill for zero-friction messaging, media dispatch (defaulting to Vandana Kesan `9958544123`), 300 PPI Illustrator artboard export & dual delivery, and Design Drop file ingestion.

---

## 2. Third-Party Agent Skills (`third-party-skills/` — 63 Skills)

A comprehensive library of 63 specialized developer, architecture, security, and testing skills:
- **Frameworks & Languages**: `nextjs-app-router-patterns`, `nextjs-best-practices`, `react-best-practices`, `react-patterns`, `typescript-expert`, `javascript-pro`, `nodejs-best-practices`, `shadcn`, `tailwind-patterns`, `build-ui`.
- **AI & LLM Architecture**: `ai-agents-architect`, `agent-evaluation`, `agent-evaluation-reporting`, `agent-memory-systems`, `agent-harness-fault-injection`, `langfuse`, `langgraph`, `llm-app-patterns`, `llm-evaluation`, `prompt-caching`, `prompt-engineering`, `rag-engineer`, `rag-implementation`, `context-window-management`.
- **Testing & QA**: `e2e-testing-patterns`, `playwright-skill`, `browser-automation`, `webapp-testing`, `test-driven-development`, `test-fixing`, `testing-patterns`, `python-testing-patterns`, `k6-load-testing`, `api-contract-testing`.
- **Security & Penetration Testing**: `security-auditor`, `threat-modeling-expert`, `vulnerability-scanner`, `web-security-testing`, `api-security-testing`, `burp-suite-testing`, `cloud-penetration-testing`, `ethical-hacking-methodology`, `linux-privilege-escalation`, `sast-configuration`, `top-web-vulnerabilities`, `skill-security-audit`.
- **Auditing & Accessibility**: `accessibility-compliance-accessibility-audit`, `ui-a11y`, `screen-reader-testing`, `seo-audit`, `code-review-checklist`, `concise-planning`, `form-cro`, `lint-and-validate`, `systematic-debugging`.
- **Tooling & MCP**: `mcp-builder`, `mcp-tool-developer`, `ci-cd-and-automation`, `git-pushing`.

---

## 3. MCP Servers & Integrations (`mcp_config.json` & `mcp-schemas/`)

- **`blender-mcp`**: Live two-way Blender automation and 3D rendering (`127.0.0.1:9876`).
- **`brand-engine`**: Category deconstruction, typographic kerning auditing, and environmental mockups.
- **`canva`**: Multi-account Canva asset management, background remover, and design generation.
- **`google-flow`**: Cinematic video (Omni 1.1 Flash / Veo) and image (Nano Banana 2.1) generation via flow.google.
- **`instagram`**: Multi-account publishing, Reels, Stories, and Instagram Live streaming.
- **`magnific`**: Headless icon placement and AI generation for Illustrator.
- **`vercel-mcp`**: Serverless deployment, environment variables, and project inspection.
- **`whatsapp`**: Local WhatsApp messaging, contact classification, and artboard dispatch.
- **`vertex-ai-search`** & **`google-cloud-apikeys`**: Cloud enterprise search and key management.

---

## 4. Custom Agent Rules (`rules/` — 19 Rules)

- `application-session-lifecycle.md`: Rules for handling persistent application sessions across turns.
- `autonomous-designer-core.md`: Core behavioral rules for autonomous visual design execution.
- `brand-engine-mcp.md`: Brand identity guidelines, anti-sameness audits, and typographic sovereignty.
- `codex-ad-improvement-critique.md`: Consultation patterns with OpenAI Codex for ad review.
- `codex-design-philosophy.md`: Design principles derived from Codex architectural critiques.
- `codex-full-design-philosophy.md`: Comprehensive design philosophy and typography guidelines.
- `codex-illustrator-effects-guide.md`: Guidance on styling, appearance panels, and vector effects.
- `codex-square-ad-blueprint.md`: Grid, hierarchy, and spatial rules for 1:1 square creatives.
- `equal-pointer-weights.md`: Accessibility and interaction rules for UI pointer targets.
- `fast_download.md`: Headless fast asset acquisition guidelines.
- `illustrator-editor.md`: Safe in-place editing workflows for open Illustrator documents.
- `illustrator-journal-starter.md`: Rules for editorial journal setup and native auto-size controls.
- `illustrator-whatsapp.md`: Strict rules for exporting and sending Illustrator artboards to WhatsApp.
- `magnific.md`: In-place vector placement and smart palette-matching guidelines.
- `photoshop-generative-expand.md`: Guidelines for Generative Expand and canvas extension in Photoshop.
- `smooth-cursor-movement.md`: Physics-based cursor smoothing for interactive demos.
- `user-meta-ads-design-standard.md`: Standards for Meta ad creatives, text overlays, and compliance.
- `verbatim-content-integrity.md`: Absolute preservation of user text and copy without hallucinations.
- `whatsapp.md`: Direct contact communication rules and default recipient definitions.

---

## Restoration on a New Machine

Clone this repository directly into `~/.gemini/config`:

```bash
git clone git@github.com:fegerjhytk/antigravity-skills.git ~/.gemini/config
```
