# Uniform Smooth Cursor Movement Rule (Codex Computer-Use Standard)

When automating Adobe Photoshop, Illustrator, desktop UI controls, or computer-use actions on macOS:

- **UNIFORM, CONTINUOUS MOUSE TRAJECTORY**:
  - **NEVER** teleport or instantaneously snap the mouse cursor across disparate screen coordinates.
  - All mouse movements between screen locations, toolbars, modal dialogs, and canvas positions MUST follow a continuous, uniform or natural Bézier trajectory.
  - The cursor moves at a steady, human-observable velocity (`steps >= max(15, dist / 15)` with `10-20ms` step interpolation) matching the Codex Computer-Use cursor standard.

- **CLICK & DRAG PROTOCOLS**:
  - Always move the cursor smoothly to the exact target UI element before dispatching `LeftMouseDown` and `LeftMouseUp`.
  - When dragging or selecting on canvas, interpolate intermediate drag points (`kCGEventLeftMouseDragged`) along the vector path before releasing the mouse button.

- **INTEGRATION**:
  - Utilize `/Users/admin/Desktop/AI_Design_Studio/Scripts/smooth_cursor.py` for all native macOS CoreGraphics cursor navigation.
