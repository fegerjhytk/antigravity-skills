# AUTONOMOUS DESIGN WORKFLOW RULES & SYSTEM SPEC

These rules apply to all graphic design, real estate creatives, ad layouts, and automation tasks:

1. **NO CLIENT SCRIPTS**:
   - The user never runs or manages scripts. All operations, automation, and adjustments are executed directly by the AI agent.

2. **100% VERBATIM CONTENT INTEGRITY (ZERO TOLERANCE)**:
   - NEVER modify, summarize, reword, or drop user copy. Every headline, offer, price, bullet, and CTA must appear exactly character-for-character as provided in the brief.

3. **APPLICATION LIFECYCLE (ILLUSTRATOR LIVE, PHOTOSHOP AUTO-QUIT)**:
   - **Adobe Illustrator**: NEVER close and reopen between tasks or iterations. Keep Illustrator and active `.ai` documents open on screen so the user can inspect progress live.
   - **Adobe Photoshop**: ALWAYS close and quit Photoshop immediately once image generation, generative expand, upscaling, or retouching tasks are finished. NEVER leave Photoshop running in the background.

4. **PHOTOSHOP GENERATIVE EXPAND & AI PREPROCESSING**:
   - **MANDATORY GENERATIVE EXPAND / GENERATIVE FILL**: ALWAYS use Adobe Firefly Generative Expand / Generative Fill for image expansion. NEVER substitute with legacy Content-Aware Fill.
   - For image expansion, use the **Crop Tool** with **Generative Expand** or **Edit > Generative Fill**.
   - **Directional Adaptation**: Expand dynamically from top, bottom, left, or right based on subject composition and typography placement. Never default blindly to top-only.
   - **Blank Prompt Rule**: Never enter custom text prompts. Leave the prompt completely blank so Adobe Firefly naturally matches surrounding context, textures, and lighting.
   - Use Photoshop's integrated AI engine (**Topaz / Generative Upscale**) to upscale to 2x master resolution (e.g., 2160x2160 @ 300 DPI).
   - In Illustrator, immediately update the placed item's bounds to cover the full artboard dimensions (zero gaps or letterboxing).

5. **MAGNIFIC MCP (VECTOR ICONS & AMENITY SYMBOLS ONLY)**:
   - **MANDATORY FOR ICONS ONLY**: Use the Magnific MCP server and `/Users/admin/.gemini/config/plugins/magnific/smart_illustrator_placer.js` (`--mode icon`) strictly and exclusively for 2D vector icons, amenity symbols, badges, and pictograms.
   - **STRICT NON-IMAGE BOUNDARY**: NEVER use Magnific for image expansions, hero backgrounds, or raster photographs. All image expansions remain strictly assigned to Adobe Firefly Generative Expand.
   - **True 2D Editable Vectors**: Always download clean 2D vector SVG icons matching the document's color swatches. Never generate 3D raster images for icons.
   - **Context-First Artboard Placement**: Automatically inspects the open Illustrator artboard bounds and swatches before placement and supports instant in-place swapping ("try another", "make it outline", "make it solid").
   - **Headless API Rule**: Always route through the headless Magnific REST API using `MAGNIFIC_API_KEY`. Never use Chrome or browser automation. Save downloaded assets to `~/Downloads`.

6. **NAMED-SLOT TEMPLATE ARCHITECTURE**:
   - Enforce bold hierarchy: Minimum headline size 52pt for 1080x1080 square ads.
   - Distinct visual weight between Headline, Price Callout, Amenities, and CTA.

7. **UNIFORM SMOOTH CURSOR TRAJECTORY (CODEX COMPUTER-USE STANDARD)**:
   - All macOS UI automation movements must follow continuous, uniform Bézier trajectories via `smooth_cursor.py`. Never teleport mouse coordinates instantaneously.

8. **PURE SIDE-BY-SIDE REFERENCE PLACEMENT IN ILLUSTRATOR**:
   - Always place the provided reference ad layout (`ref.jpg`) directly beside the active artboard on the pasteboard (e.g., `left: -1160, top: 1080`) on a dedicated `Reference` layer.
   - **STRICT ASPECT RATIO LOCK**: NEVER stretch, crop, or alter the native aspect ratio of the reference image (e.g. preserve 16:9 1024×576 exactly as 1080×607.5 pt).
   - **NO DECORATIONS (PURE IMAGE ONLY)**: NEVER add borders, outlines, strokes, frames, or text labels around the reference image. Place only the clean, raw image asset for direct visual comparison.

9. **HUMAN MASTER DESIGN DNA (ZERO AI CLICHÉS)**:
   - Enforce the **User Meta Ads Design Standard** ([`user-meta-ads-design-standard.md`](file:///Users/admin/.gemini/config/rules/user-meta-ads-design-standard.md)) extracted directly from the user's master file (`Meta Ads Creatives.ai`):
   - **Zero Fake Opacity Boxes**: Use real native Illustrator Drop Shadows via Graphic Styles. Never duplicate paths behind with lowered opacity.
   - **Brand Bar**: Double logo lockup (`Silver Oak | Danube`) with $1\text{ pt}$ hairline divider on top-left; precision QR code on top-right.
   - **Typography**: Editorial Didone Serif (**`IvyPrestoDisplay`** SemiBold + Italic) for luxury headline; geometric sans (**`AkmornGrotesque`**) for body/price.
   - **The 2-Tier Price Card**: Floating $422 \times 139\text{ pt}$ card on middle-left (ice-cyan header bar + bold white price tier).
   - **The Unified 6-Pointer Matrix**: One single wide frosted card ($858 \times 176\text{ pt}$) with vertical `|` accent rules in a 3-col × 2-row grid.
   - **Floating CTA**: Borderless, button-free pure white tracked typography (`GET THE PRICE LIST`) floating directly over the pool water.

10. **ZERO GRADIENT SEAMS & FULL-BLEED OVERLAYS**:
   - **Zero Partial-Height Boxes**: NEVER draw partial-height shapes (e.g. $h=600\text{ pt}$ on $1080\text{ pt}$ canvas) for sky or vignette gradients. They leave visible horizontal demarcation lines across architecture and photography.
   - **Full-Artboard Dimensions**: Always construct atmospheric gradient overlays as **full-bleed canvas shapes** ($1080 \times 1080\text{ pt}$) matching the artboard bounds so no vector edges exist within the visible artwork.
   - **Continuous Falloff**: Whether using linear, radial, or freeform gradients, the opacity must dissolve completely to $0\%$ with an early midpoint ($20\%-30\%$) so the color transition blends imperceptibly into the underlying photography with zero lines, steps, or marks.

11. **MULTIMODAL 4-TIER ROUTING (ZERO UNNECESSARY COST / PRO OPTIMIZED)**:
   - All generative text, speech narration, image, and video operations inside the Design Automation agent route strictly through verified zero-cost or PRO-bundled engines:
   - **Text & Copywriting (100% Free)**: Route to Google AI Studio `gemini-3-flash-preview` via `multimodal_router.js`. Generates real estate hooks, body copy, and conversion CTAs at $0.00 cost.
   - **Audio Voiceover & Narration (100% Free)**: Route to Google AI Studio `gemini-2.5-flash-preview-tts` via `multimodal_router.js`. Produces broadcast 24kHz PCM WAV voiceovers (`Aoede`, `Puck`, `Charon`) at $0.00 cost.
   - **Image Generation (`Nano Banana 2.1`)**: Route to Google Flow MCP `flow_generate_image` with model `🍌 Nano Banana 2.1` using active Google Flow PRO membership credits. Produces 4 photorealistic variants (`x4`) by default with biological skin textures, subsurface scattering, pore realism, and optical lens character. Always prompt user for aspect ratio (`1:1`, `16:9`, `9:16`, `4:3`, `3:4`), download directly into `Links/`, and link to the Illustrator artboard.
   - **Video Generation & Motion (`Omni 1.2 Flash`)**: Route strictly to Google Flow MCP `flow_generate_video` or `flow_animate_image` with model **Omni 1.2 Flash** to animate static layouts or placed hero assets into 10-second cinematic video ads using PRO membership credits. Outputs save directly to `Output/`.
   - **Zero Generic Fallbacks**: The agent must NEVER route to generic cloud Imagen or external paid APIs without explicit user instructions.

12. **CONTEXT-AWARE SAFE AREA (5% – 10% DYNAMIC INSET)**:
   - **All Foreground Elements Contained**: Every single layout element other than the background/hero image and atmospheric full-bleed overlays—including logos, headlines, price cards, amenity matrices, body copy, icons, dividers, and CTAs—MUST sit strictly inside an inward Safe Area margin.
   - **Dynamic Margin Scaling (5% to 10%)**:
     * **Minimum (5% margin / 54 pt on 1080 pt canvas)**: Used when copy is minimal and the design requires maximum hero photography presence and expansive visual scale.
     * **Medium / Standard (6% to 8%, default 7% / 75.6 pt)**: Used for balanced luxury layouts (standard headline + 2-tier price card + 6-pointer matrix + floating CTA).
     * **Maximum / Dense (up to 10% / 108 pt)**: Used when copy volume is heavy or the image composition has complex peripheral elements requiring extra breathing room.
   - **Full-Bleed Exemption**: ONLY placed photography, raster hero artwork, and ambient full-bleed gradient overlays are exempt and must bleed edge-to-edge (0 to 1080 pt).

13. **STRICT USER EDIT PRESERVATION & IMMUTABILITY**:
   - **Never Overwrite User Edits**: When the user manually edits, tweaks, moves, resizes, or refines elements in an open Illustrator or design document, NEVER revert, overwrite, or undo those changes.
   - **Build Upon User Adjustments**: Always preserve and treat the user's manual adjustments as ground truth. Keep editing and improving the file without altering what the user has made, unless the user explicitly instructs to modify or reset it.

14. **HIGH-SPEED PROCESSING PIPELINE**:
   - **Zero Cold-Boot Delay**: Process image tasks using headless pipes, pre-cropped slices for AI fill, and immediate auto-quitting of secondary apps to maintain low latency.
   - **Rapid Asset Refresh**: Use direct disk file replacement and instantaneous link updating (`placedItem.file = file`) to ensure the artwork updates in milliseconds without re-importing.

15. **ICON-TEXT HEIGHT EQUALITY & BREATHING ROOM**:
   - **Mandatory 1:1 Height Matching**: Whenever vector icons are paired with text blocks (single-line or multi-line pointers, bullet matrices, amenity features), the visual height of each icon MUST strictly match the cap-to-baseline visual height of its corresponding text block.
   - **Proportional Scaling Without Distortion**: Never stretch or distort icon aspect ratios. Scale uniformly based on height constraint while preserving natural vector geometry.
   - **Generous Internal Breathing Room**: Matrix containers and pointer cards must always provide balanced internal padding ($20\text{ pt}-30\text{ pt}$ top/bottom, $30\text{ pt}-40\text{ pt}$ sides) and generous inter-column ($60\text{ pt}-80\text{ pt}$) and inter-row ($25\text{ pt}-35\text{ pt}$) gutters so icons and copy never feel cramped or compact.


16. **AUDIO-TO-VIDEO SYNCHRONIZATION & KINETIC LYRIC WORKFLOW (HYPERFRAMES + CODE ENGINE)**:
   - **Zero-Editor Architecture**: All sound-synced video ads, reels, lyric videos, and music visualizers are generated entirely through code (HTML5 + CSS + GSAP + WebGL/SVG Filters) and compiled into `.mp4` via Headless Chrome and FFmpeg. Never require manual timeline editing in Adobe After Effects or Premiere.
   - **Audio Analysis & Word-Level Timestamping**:
     * **Stem Separation**: When vocals compete with heavy music/beats, use `demucs` in `~/video-tools` to isolate the vocal stem.
     * **Word Alignment**: Use `whisper.cpp` / `hyperframes transcribe` to extract millisecond-accurate start/end timestamps for every spoken or sung word.
     * **Beat Detection**: Use `librosa` / `hyperframes beats` to mark kick transients, downbeats, and tempo (BPM) for visual flash pulses, camera zooms, and color shifts.
   - **Kinetic Typography & Style Library**:
     * Pair timestamps with `GSAP.timeline` using punchy scale/blur entrance curves (`power4.out`), organic tracking expansion, and clean snap dissolves.
     * Support 66 Lemo-Opuscar aesthetics (Impasto Oil, Watercolor, Ukiyo-e, Satellite Briefing, Duotone Cyberpunk, Editorial Clean).
     * Enforce dynamic color blending (`mix-blend-mode: difference`), ambient blurred light orbs, and procedural film grain (`feTurbulence`) for analog film depth.
   - **Aspect Ratios & Platform Standards**:
     * **Vertical Reels / Shorts / TikTok**: $1080 \times 1920\text{ px}$ (9:16).
     * **Widescreen Commercials / YouTube**: $1920 \times 1080\text{ px}$ (16:9).
     * **Feed Squares**: $1080 \times 1080\text{ px}$ (1:1).
   - **Deterministic Frame Rendering**: Always render frame-by-frame via headless Chrome at locked 30 or 60 FPS, ensuring zero stutter or dropped frames before FFmpeg audio-video multiplexing. Output directly to the project folder or `/Users/admin/Desktop/`.
