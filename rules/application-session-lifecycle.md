# Software Session Lifecycle Rule

When automating Adobe Illustrator, Photoshop, After Effects, Blender, or any creative desktop application:

- **ADOBE ILLUSTRATOR — KEEP OPEN FOR LIVE WORKSPACE VIEWING**:
  - Keep Adobe Illustrator running and keep the active `.ai` document open on screen so the user can inspect progress live in the workspace.
  - NEVER repeatedly close and reopen Illustrator between edits, tasks, or iterations.
  - Only close when explicitly requested by the user.

- **ADOBE PHOTOSHOP — ALWAYS QUIT IMMEDIATELY AFTER TASK COMPLETION**:
  - When image operations (Generative Expand, Content-Aware Fill, Neural Upscaling, background cutout, layer extraction) in Photoshop are finished:
    1. Save/export the required linked asset into the project `Links/` folder.
    2. Close all working documents without prompting (`SaveOptions.DONOTSAVECHANGES`).
    3. **ALWAYS QUIT ADOBE PHOTOSHOP IMMEDIATELY**.
  - **NEVER** leave Photoshop running in the background. It consumes system RAM, GPU handles, and background processes.
