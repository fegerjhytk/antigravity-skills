---
name: frontend-design
description: Production-grade frontend design engineering skill enforcing structured design tokens, component hierarchy, fluid typography scales, and responsive Bento grids.
---

# Frontend Design Engineering (`/frontend-design`)

## Guidelines & Principles
- **Strict Layout Constraints**: Never allow fixed pixel widths to cause horizontal overflow on mobile viewports (<390px). Always use responsive clamping, percentage widths, or grid auto-fit layouts.
- **Micro-Typography**: Tighten display titles with optical negative tracking (`-0.015em` to `-0.025em`) and short leading (`0.85` to `1.15`). Keep body copy comfortable with generous line-height (`1.6` to `1.75`).
- **Surface Elevation**: Avoid heavy drop-shadows or thick 2px borders. Use modern featherweight 1px borders (`border-white/10` or `border-neutral-200/50`) paired with multi-stage diffused shadows.
- **Direct Cloud Integration**: Use high-speed CDN / Google Cloud Storage direct asset streaming for video cards and media reels.
