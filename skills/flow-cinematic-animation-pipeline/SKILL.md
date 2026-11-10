---
name: flow-cinematic-animation-pipeline
description: End-to-end cinematic AI video animation pipeline for Google Flow. Enforces mandatory step-by-step workflow: Character Creation (Portrait, Full Body, Voice) -> 5 Scene Plates -> Master Storyboard Blueprint -> Ingredient Binding via @ shortcut -> 15s Multi-Shot Video Generation (Omni 1.2 Flash) -> Strict Zero-Auto-Download rule.
---

# Google Flow Cinematic Animation Pipeline

This skill codifies the verified 5-stage production animation pipeline for creating multi-shot cinematic videos from scratch in Google Flow (`flow.google.com`).

---

## 🏗️ The 5-Stage Production Workflow

```
[ Stage 1: Character ] ➔ [ Stage 2: Scene Plates ] ➔ [ Stage 3: Master Storyboard ] ➔ [ Stage 4: Ingredient Binding ] ➔ [ Stage 5: Final Video ]
  - Headshot Portrait      - 5 Shot-Specific Plates    - 5-Beat Chronological Grid      - @ Character Ingredient         - Omni 1.2 Flash (15s, 16:9)
  - Full-Body Stand        - 16:9 Widescreen           - Camera Kinematics              - @ Scene Plates                 - Theatrical Trailer Pacing
  - Locked Voice Model     - Nano Banana 2.1           - Timecoded Dialogue             - Video Mode Locked              - Zero Local Auto-Download
```

---

## Stage 1: Character Creation (In Characters Panel)
- **Navigate**: Open the dedicated `Characters` panel (`accessibility_new Characters`).
- **Portrait Generation**: Render high-res headshot variants with neutral studio lighting.
- **Full Body Generation**:
  - Click `[ Create body ]` (`accessibility_new Create body`).
  - **CRITICAL**: Do NOT type body descriptions into the left *Character info* textarea. Type the body prompt directly into the bottom ProseMirror bar (`Describe body and outfit...`).
  - Example prompt: `Full-body standing portrait from head to combat boots, tailored outfit, neutral gray studio backdrop, sharp focus, 8k photorealistic.`
- **Voice Profile Assignment**: Select and lock an expressive voice model (e.g. `Algenib` for male gravelly/low pitch, or female alternatives) and confirm with `Add to character`.
- **Save**: Click `Done` to register the character in the project library.

---

## Stage 2: 5-Shot Environment Plates (In Scenes / Media Panel)
- **Settings**: Engine locked to `🍌 Nano Banana 2.1`, Aspect Ratio `16:9`, Thinking Level `High`.
- **Generate 5 Sequential Visual Plates**:
  1. **Shot 01 (0–3s)**: Wide Establishing (35mm Anamorphic) — Environment scale, spatial geometry, atmospheric fog/twilight.
  2. **Shot 02 (3–6s)**: Medium Tracking — Character physically navigating space with dynamic prop (lantern/torch).
  3. **Shot 3 (6–9s)**: Macro Insert — Close-up mechanical interaction or environmental mechanism awakening.
  4. **Shot 4 (9–12s)**: Medium Close-Up — Character reaction and dialogue delivery in dramatic lighting.
  5. **Shot 5 (12–15s)**: High Crane Climax — Broad vertical reveal of the central narrative payoff / relic.

---

## Stage 3: Master Storyboard & Blueprint
- **Composition**: Generate a consolidated production storyboard visual combining:
  - **Left Anchor Panel**: Character dossier, full-body render, wardrobe specs, voice model, and performance contract.
  - **Right Panel (5-Shot Grid)**: Sequential scene plates with timecodes (0–3s, 3–6s, 6–9s, 9–12s, 12–15s), camera motion specs (skimming glide, lateral track, Dutch tilt, push-in, crane pedestal), and timecoded dialogue lines.
- **Artifact Hosting**: Save as HTML and high-res image within the project workspace (`<appDataDir>/brain/<conversation-id>/storyboard_assets/`).

---

## Stage 4: Native Ingredient Binding via Shortcuts
- **Engine Switching**: Switch Settings trigger to **Video** (`Omni 1.2 Flash · 360p/720p · 15s · 16:9 · x1`).
- **No-Misclick Binding**: Use the **`@` keyboard shortcut** directly inside the ProseMirror prompt bar:
  - Type `@` to open the autocomplete ingredients palette.
  - Select `@<Character Name>` to bind the character model and voice.
  - Select `@<Scene Plate 1..5>` to bind the scene plates.
- **Directorial Action Prompt**: Inject comprehensive multi-beat camera angles, hydrodynamic/particle physics, and timecoded dialogue lines.

---

## Stage 5: Video Generation & Strict Local Storage Governance
- **Review & Approval Gate**: Present the staged prompt and ingredient chips to the user for explicit approval before hitting generate.
- **Render Execution**: Submit to `Omni 1.2 Flash`.
- **STRICT USER GOVERNANCE RULE**: **Never automatically download video or image files to personal `/Users/admin/Downloads`** unless explicitly requested by the user. Keep all rendered media active on the live Google Flow canvas.
