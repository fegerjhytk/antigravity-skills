---
name: flux-image-gen
description: Generate high-resolution, photorealistic, or artistic images using the FLUX.1 model via Pollinations.ai (100% free, zero authentication required). Saves images directly to ~/Downloads.
---

# FLUX.1 Image Generation Skill

Use this skill when the user asks to generate images, create mockups, produce illustrations, or generate artwork using FLUX without any API keys or subscriptions.

## Available Tools

- `flux_generate_image`: Generates an image using FLUX.1 and saves it to local disk (`~/Downloads`).
  - `prompt` (string, required): Detailed prompt describing the scene, style, lighting, and composition.
  - `width` (integer, default: 1024): Output image width.
  - `height` (integer, default: 1024): Output image height.
  - `model` (string, default: "flux"):
    - `"flux"`: State-of-the-art general generation and text in images.
    - `"flux-realism"`: Tuned for realistic portraits and natural photography.
    - `"turbo"`: High speed generation.
  - `save_directory` (string, default: `"/Users/deep/Downloads"`): Local folder destination.
  - `filename` (string, optional): Specific filename to save as.

## Best Practices
- FLUX excels at detailed natural language prompts. Include sensory details, lighting (e.g. "cinematic golden hour backlight"), and rendering style.
- FLUX can accurately render legible words in quotes (e.g. `a coffee cup with "MORNING" printed on it`).
- Provide the user with the clickable local path `file:///Users/deep/Downloads/...` upon completion.
