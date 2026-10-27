---
name: powerpoint-image-sync
description: Automatically places images from any specified folder onto sequenced blank PowerPoint slides using Format Background -> Picture Fill. Triggers when the user provides an image directory/path and asks to place/import/sync images into PowerPoint.
---

# PowerPoint Image Sequence Background Sync

This skill automates placing image sequences from any local or cloud folder (e.g., Google Drive, Desktop, Downloads) directly into Microsoft PowerPoint on macOS as slide backgrounds.

## Workflow

When the user provides an image folder location and asks to place/sync images into PowerPoint:

1. **Sort Image Files in Natural Numerical Order**:
   - Extract all valid image files (`.png`, `.jpg`, `.jpeg`, `.webp`, `.tif`).
   - Use natural sorting (so files like `image_1.png`, `image_2.png`, ... `image_10.png` are in correct numeric sequence, avoiding lexical sort issues).

2. **Execute AppleScript Automation**:
   - Communicate with the active open Microsoft PowerPoint presentation.
   - Adjust the slide count to match the total image count:
     - Add blank slides if count is less than needed (`make new slide at end with properties {layout:slide layout blank}`).
     - Delete extra slides if count exceeds needed.
   - For every slide in sequence:
     - Set layout to `slide layout blank`.
     - Set `follow master background` to `false`.
     - Apply picture fill:
       ```applescript
       user picture (fill format of background of slide i) picture file (POSIX file "/path/to/image.png")
       ```

3. **Verify and Confirm**:
   - Inspect slides to ensure all backgrounds have `fill format type: fill picture`.
   - Confirm total slides updated and list the sequence to the user.

## Helper Python Script

A reusable script pattern for this task:

```python
import os
import re
import subprocess

def sync_images_to_ppt(folder_path):
    def natural_sort_key(s):
        return [int(text) if text.isdigit() else text.lower() for text in re.split(r'(\d+)', s)]

    valid_exts = ('.png', '.jpg', '.jpeg', '.webp', '.tif')
    png_files = [os.path.join(folder_path, f) for f in os.listdir(folder_path) 
                 if f.lower().endswith(valid_exts) and not f.startswith('.')]
    png_files.sort(key=lambda p: natural_sort_key(os.path.basename(p)))

    if not png_files:
        print("No images found in folder.")
        return False

    script_lines = [
        'tell application "Microsoft PowerPoint"',
        '    set activePres to active presentation',
        f'    set totalNeeded to {len(png_files)}',
        '    set curCount to count of slides of activePres',
        '    repeat while curCount < totalNeeded',
        '        make new slide at end of activePres with properties {layout:slide layout blank}',
        '        set curCount to count of slides of activePres',
        '    end repeat',
        '    repeat while curCount > totalNeeded',
        '        delete slide curCount of activePres',
        '        set curCount to count of slides of activePres',
        '    end repeat'
    ]

    for idx, img_path in enumerate(png_files, 1):
        escaped_path = img_path.replace('"', '\\"')
        script_lines.extend([
            f'    set s to slide {idx} of activePres',
            '    set layout of s to slide layout blank',
            '    set follow master background of s to false',
            '    set bg to background of s',
            f'    user picture (fill format of bg) picture file (POSIX file "{escaped_path}")'
        ])

    script_lines.extend([
        '    return "Success: " & (count of slides of activePres) & " slides updated"',
        'end tell'
    ])

    script_path = "/tmp/apply_ppt_backgrounds.applescript"
    with open(script_path, "w") as f:
        f.write("\n".join(script_lines))

    res = subprocess.run(["osascript", script_path], capture_output=True, text=True)
    return res.returncode == 0
```
