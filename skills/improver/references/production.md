# Production guidance

## Gemini image execution

Use only a verified Google Gemini image-capable model for generation and edits in this Anti-Gravity edition. Discover the current tool/schema and model/provider metadata rather than copying OpenAI-specific tool names or parameters. Keep the user's chosen Gemini model if supplied and supported. Report missing Gemini access instead of falling back to ChatGPT/OpenAI or another provider. No image generation is required merely to install or validate this skill.

## Brief per artboard

Capture source identity, aspect ratio, exact copy in reading order, hierarchy, required placement relationships, branding/functional assets, palette sources and roles, relevant references, user dissatisfaction, accepted choices, requested modes, and destination. Keep facts separate between artboards. Campaign consistency may share styling; it must not duplicate different offers.

## Prompt distinction

**Improved:** identify the original as a content/order guide. Describe a different visual direction and how it solves observed weaknesses. State the content, order, palette, and asset invariants.

**Refined:** identify the original as an edit target. Name the composition and identity relationships to preserve, then specify concrete polish changes. Avoid a new aesthetic or wholesale layout replacement unless requested.

Both prompts should state purpose, aspect ratio, input roles, exact copy/hierarchy, colour codes/roles, allowed changes, invariants, reserved asset spaces, and artwork-only output without application UI or pasteboard. Do not reproduce swatch names, reference captions, editorial notes, or unrelated marketing copy.

## Acceptance checks

- All essential text is present, accurate, and readable; numbers and percentages match.
- Reading order and required relationships remain intact.
- Primary/accent colour roles match the brief.
- Branding has not visibly drifted; generated approximations are identified.
- No clipping, collisions, weak contrast, or excessive decoration.
- Imagery supports this artboard; QR/contact details are original or explicitly reserved.
- Improved is meaningfully different with a concrete design benefit.
- Refined is recognisably the user's design with demonstrable polish.

Tool success alone is insufficient. Raster generation does not prove QR validity, exact vector branding, exact pixel colours, or pixel-perfect typography. Describe only visibly achieved changes.

## Behaviour examples

- “Refine artboard 6”: only refine artboard 6, regardless of total artboard count.
- “Improve these two posters”: only improved outputs when that mode is explicit.
- “These designs aren't working; use The Improver”: both modes for requested designs.
- No outside reference: choose an appropriate direction without blocking for an upload.
- A new project palette: use it without inheriting a previous palette.
- “Keep everything, just improve spacing”: honour preservation constraints as a refinement, explaining briefly.
