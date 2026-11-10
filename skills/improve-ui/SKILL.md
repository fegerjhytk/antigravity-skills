---
name: improve-ui
description: Systematic UI & layout audit skill to detect horizontal blowout, contrast violations, broken images, and missing responsive states across modern web interfaces.
---

# UI & Layout Quality Audit (`/improve-ui`)

## Audit Checklist
1. **Viewport & Horizontal Overflow**: Verify `overflow-x: clip` or `hidden` on root containers. Ensure zero horizontal scrollbars on mobile widths down to 320px.
2. **Media & Broken Link Verification**: Ensure all `<img>` and `<video>` tags have valid sources, fallback poster attributes, and graceful `onerror` DOM fallbacks.
3. **Typography & Legibility**: Verify WCAG AA color contrast (minimum 4.5:1 for body copy and 3:1 for large display titles).
4. **Modal Dialogs & Accessibility**: Ensure native `<dialog>` elements implement keyboard focus traps, `Escape` key close listeners, and prevent background scroll bleeding.
5. **Interactive Touch Targets**: Ensure all buttons and links maintain a minimum tap target of 44x44px on mobile viewports.
