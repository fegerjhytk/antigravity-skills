# Photoshop Generative Expand & AI Upscaling Standard Protocol

When preprocessing imagery in Adobe Photoshop for design and ad layouts:

1. **NO PROMPT REQUIREMENT (BLANK PROMPT RULE)**:
   - When triggering **Generative Fill** or **Generative Expand**, **NEVER** enter custom descriptive prompts (e.g., do not type "sky with clouds" or descriptive strings).
   - Leaving the prompt completely blank allows Adobe Firefly to automatically analyze surrounding context, lighting, color gamut, texture, and architectural lines, producing a seamless, organic continuation without artificial bias.

2. **GENERATIVE EXPAND WORKFLOW (CROP TOOL) & DYNAMIC DIRECTIONAL EXPANSION**:
   - **Activate Tool**: Select the **Crop Tool** (`C`).
   - **Dynamic Directional Expansion**:
     * **NEVER** blindly expand from the top only.
     * Evaluate the composition, focal subject, and typography placement:
       - **Top expansion**: When typography requires sky/headroom while keeping architecture/grounded subjects anchored at the bottom.
       - **Bottom expansion**: When extending foreground, water, reflections, or floor space below headline elements.
       - **Left / Right expansion**: When transitioning landscape images into square/vertical formats, or when side copy/badges need negative space.
       - **Uniform / Multi-side expansion**: When framing requires breathing room on all sides.
   - **Fill Mode**: In the Crop tool options bar, set **Fill** to **Generative Expand**.
   - **Generate**: Leave the prompt bar blank and click **Generate** (or press Enter) to consume generative credits and synthesize the expansion.

3. **INBUILT TOPAZ AI UPSCALING**:
   - Following Generative Expand, trigger Photoshop's integrated AI upscaling engine (Topaz Gigapixel 2x scale / Generative Upscale) to elevate the master asset to ultra-sharp resolution (e.g. 2160×2160 @ 300 DPI).

4. **FULL-FRAME ILLUSTRATOR RESCALING (ZERO CROPPING GAPS)**:
   - When placing or updating the expanded asset in Adobe Illustrator, **ALWAYS** adjust the placed item's geometric bounds to match the entire artboard (e.g., `[0, 1080, 1080, 1080]`).
   - Never leave unadjusted letterboxes, pillarboxes, or cropped borders.
