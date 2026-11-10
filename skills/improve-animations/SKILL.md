---
name: improve-animations
description: Animation performance and kinetic physics skill focusing on GSAP ScrollTrigger, Lenis smooth scrolling, 60fps GPU transforms, and reduced motion safety.
---

# Animation & Kinetic Motion (`/improve-animations`)

## Principles
1. **GPU Acceleration**: Always animate `transform` (`translate3d`, `scale`, `rotate`) and `opacity`. Never animate `width`, `height`, `top`, `left`, or `margin` to prevent layout reflows and jank.
2. **Smooth Scrolling (Lenis)**: Ensure Lenis is configured with appropriate damping (`lerp: 0.1` or `duration: 1.2`) and clean integration with sticky headers and modal dialogs.
3. **Accessibility**: Always respect `@media (prefers-reduced-motion: reduce)` by disabling aggressive kinetic animations or switching to instant opacity fades.
4. **Dynamic Video Cards**: Use `preload="metadata"` for video cards to save bandwidth, and play on viewport intersection or hover with seamless loop transitions.
