# Codex Square Mobile-First Instagram Ad Blueprint (1080×1080)

When designing 1:1 square creatives for Instagram feed:

1. **MOBILE-FIRST SCALE INVARIANT (BIGGER THAN NORMAL)**:
   - On mobile screens (360–390 px viewport), standard desktop type sizes become illegible.
   - **Headline**: 60–72 pt Bold (leading 64–76 pt).
   - **Core Offer / Starting Price**: 56–62 pt Bold accent color (cyan/gold).
   - **Amenity / Pointer Cards**: 32–36 pt Semibold with 40 pt icons (never drop below 18 pt on square mobile formats).
   - **Call-to-Action**: 38–42 pt Bold with locked inline chevron arrow.

2. **ASYMMETRICAL ARCHITECTURAL BALANCING**:
   - **Protected Subject Region**: When architectural towers or hero subjects occupy one side (e.g. left `[0, 210, 464, 414]`), keep the facade completely clear.
   - **Open Sky Stack**: Position starting price offers, badges, and subtitles in the generative sky on the opposite side (e.g. right `[500, 240, 532, 180]`).

3. **3+2 AMENITY CARD DECK**:
   - For 5 pointers in square format, arrange as **3 + 2**:
     * Upper row: 3 equal vertical cards (`height: 160 pt`, width ~ 312 pt each).
     * Lower row: 2 equal wide cards (`height: 128 pt`, width ~ 480 pt each).
   - Cards use 94% white translucent fill (`#FFFFFF`), 16 pt corner radius, and subtle cyan line icons (`#0098AC`).

4. **SEAMLESS MULTI-STOP SKY MIST GRADIENT**:
   - Never use a flat solid opacity rectangle with a sharp cutoff.
   - Construct a multi-stop native linear gradient where all stops share the identical sky tint (`#F6FCFF` or photo sky color), and only opacity varies:
     $$100\% \to 100\% \to 94\% \to 72\% \to 40\% \to 13\% \to 0\%$$
   - The gradient must reach 0% opacity *before* the bottom bounding box of the rectangle, ensuring zero visible cutoff line against the photo.
