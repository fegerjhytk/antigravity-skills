---
name: antigravity-design-expert
description: Core UI/UX engineering skill for building production-grade, responsive web interfaces with strong typography, spatial depth, kinetic animation (GSAP / Lenis), modern Bento grids, and direct Google Cloud asset linking.
---

# Antigravity UI & Web Design Expert (`/antigravity-design-expert`)

## When to Use
- Building or refining production web interfaces, portfolios, landing pages, and interactive dashboards.
- Enforcing strict typography hierarchies, micro-spacing, and editorial aesthetic standards rather than generic AI layouts.
- Implementing kinetic animation, smooth momentum scrolling (Lenis), or GSAP ScrollTrigger transitions.
- Structuring modular Bento grids, dynamic media cards, and accessible modals.
- Linking assets directly to Google Cloud Storage (`storage.googleapis.com`) without unneeded local overhead.

---

## 🛠️ Design Architecture & Standards

### 1. Typography Hierarchy
- **Editorial Headlines**: Hero and monument titles use calibrated letterforms (e.g. `Bebas Neue`, `Oswald`, or editorial display serifs).
  - Kerning: `-0.015em` to `-0.025em` tracking for cohesion.
  - Leading: `0.85` to `1.1` to prevent vertical gaps.
- **Subheadings & Labels**: High-legibility grotesque or geometric sans (e.g. `Raleway`, `Inter`, `Plus Jakarta Sans`) with optical negative tracking (`-0.018em` to `-0.025em`).
- **Body & Captions**: Crisp reading experience with relaxed line height (`leading-[1.6]` to `leading-[1.7]`) and subtle contrast.

### 2. Spatial Depth & "Antigravity" Vibe
- **Layered Elevation**: Use subtle, multi-layered diffuse drop shadows rather than heavy harsh borders (`box-shadow: 0 10px 30px -10px rgba(0,0,0,0.06), 0 20px 25px -5px rgba(0,0,0,0.04)`).
- **Subtle Glassmorphism**: Translucent card surfaces (`bg-white/80` or `bg-neutral-900/80`), `backdrop-blur-md`, and feather-weight 1px borders (`border border-neutral-200/60` or `border-white/10`).
- **Zero Horizontal Blowout**: Strict responsive constraints with `overflow-x-hidden`, responsive clamp utilities (`clamp(2rem, 5vw, 4.5rem)`), and dynamic grid auto-fit columns.

### 3. Kinetic Motion & Interaction
- **Smooth Momentum**: Integrate Lenis smooth scrolling for natural friction and momentum.
- **ScrollTriggers**: Elements reveal with graceful upward translation (`y: 20` to `y: 0`) and opacity fades rather than jarring pops.
- **Accessible Interactions**: Native `<dialog>` or W3C accessible modals with full keyboard traps (`Escape` to close, arrow key navigation, focus return).

### 4. Direct Google Cloud Asset Linking
- All production video loops, webp thumbnails, high-res previews, and documents resolve directly to authorized Google Cloud Storage public buckets (`https://storage.googleapis.com/<bucket-name>/...`).
- Preserve fallback handlers (`onerror="this.replaceWith(...)"`) to maintain zero visual breakage if network interrupts.
