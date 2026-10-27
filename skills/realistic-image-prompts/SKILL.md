---
name: realistic-image-prompts
description: Create generation-ready prompts for photographic, natural-looking human portraits. Use for realistic portrait or lifestyle image requests; not for illustration, 3D renders, or deliberate beauty-retouching styles.
---

# Realistic Image Prompts

Create one cohesive, generation-ready prompt for the requested realistic portrait. Adapt the framing, aspect ratio, and resolution to the user's actual deliverable rather than defaulting to a fixed output size.

## Build the Prompt

Include, where relevant:

- photographic style and camera framing;
- subject: presentation, approximate age, visible features, hair, and complexion;
- believable clothing, pose, and environment;
- exactly one dominant light source with an explicit direction;
- depth of field suitable for the shot; and
- output format or dimensions when supplied or reasonably inferred.

Use concrete visual detail. "Ultra-realistic" by itself is not a realism instruction.

For human faces, add these realism cues unless they conflict with the request:

- `add very slight imperfections to the skin, slight skin texture`
- `subtle asymmetry`

Use `natural freckles` only when it suits the person and scene. These details should remain subtle: the goal is natural variation, not visibly damaged skin or distorted features.

State the dominant light in physically coherent terms, such as `soft natural window light from the left` or `warm directional sunset light from the right`. Ensure that the environment and pose can plausibly receive that light. Do not combine contradictory lighting directions.

`Kodak Portra 400` is a useful photographic color-and-grain cue for natural portrait work. Include it when its warm, film-like character supports the brief; do not use it as a substitute for credible lighting, anatomy, or material detail.

## Framing Guidance

- For extreme close-ups, prioritize restrained skin texture, subtle asymmetry, and shallow focus.
- For urban or interior lifestyle portraits, ground the scene in a specific setting and use directional daylight when appropriate.
- For outdoor golden-hour portraits, name the single warm directional source and keep shadows consistent.

## Refine Generated Results

When reviewing or iterating on an output, check:

1. **Skin:** Does it have slight natural variation rather than a smooth, plastic finish? Strengthen the skin cue if needed.
2. **Lighting:** Are highlights and shadows explained by one clear source? Replace vague or conflicting light language with one directional source.
3. **Face:** Does it look naturally balanced rather than mathematically symmetrical? Add or strengthen `subtle asymmetry` without requesting deformation.
4. **Photographic feel:** Does it read as camera-captured rather than rendered? Adjust scene-specific photographic details and depth of field.

For a final selection, generate or request 2-3 variations when the tool or workflow supports it, then choose the strongest image rather than trusting a single result.

## Response Shape

Return a complete prompt in a natural sentence or compact paragraph, not disconnected keyword fragments. If essential visual details are missing, make conservative, clearly compatible choices; ask a question only when the ambiguity would materially change the image.

Suggested structure:

> Photographic portrait of [subject], [features], wearing [clothing], [pose] in [environment], [one directional light source], add very slight imperfections to the skin, [natural freckles when appropriate], slight skin texture, subtle asymmetry, Kodak Portra 400, [depth of field], [aspect ratio/output].
