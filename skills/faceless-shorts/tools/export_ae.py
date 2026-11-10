#!/usr/bin/env python3
"""
After Effects Project Exporter for Faceless Shorts.
Generates an After Effects ExtendScript (.jsx) that builds a fully rigged,
word-synced 1080x1920 composition from local audio and Whisper timings.
"""

import json
import os
import sys
from pathlib import Path

def generate_jsx(project_dir: Path) -> Path:
    data_dir = project_dir / "data"
    words_file = data_dir / "words.json"
    lines_file = data_dir / "lines.json"
    cues_file = data_dir / "cues.json"
    mix_audio = data_dir / "mix.wav"
    narr_audio = data_dir / "narration.wav"
    
    audio_path = mix_audio if mix_audio.exists() else narr_audio
    if not audio_path.exists():
        sys.exit(f"Error: No audio file found in {data_dir} (run voice.py first)")

    with open(lines_file, "r", encoding="utf-8") as f:
        lines_data = json.load(f)
    with open(words_file, "r", encoding="utf-8") as f:
        words = json.load(f)
        
    cues = []
    if cues_file.exists():
        try:
            with open(cues_file, "r", encoding="utf-8") as f:
                raw_cues = json.load(f)
                if isinstance(raw_cues, dict):
                    cues = raw_cues.get("cues", [])
                elif isinstance(raw_cues, list):
                    cues = raw_cues
        except Exception:
            pass

    duration = float(lines_data.get("duration", 30.0)) + 1.0
    abs_audio = audio_path.resolve().as_posix()
    output_aep = (project_dir / "renders" / "faceless_short.aep").resolve().as_posix()
    
    # Group words into 2-4 word rhythmic caption cards
    chunks = []
    curr = []
    for w in words:
        curr.append(w)
        # Break on punctuation or when chunk reaches 3-4 words
        text = w.get("w", "")
        if len(curr) >= 3 or text.endswith((".", "!", "?", ",", ";")):
            start_t = curr[0]["s"]
            end_t = curr[-1]["e"]
            phrase = " ".join(x["w"] for x in curr).strip()
            chunks.append({
                "phrase": phrase,
                "start": start_t,
                "end": max(end_t, start_t + 0.3),
                "words": list(curr)
            })
            curr = []
    if curr:
        start_t = curr[0]["s"]
        end_t = curr[-1]["e"]
        phrase = " ".join(x["w"] for x in curr).strip()
        chunks.append({
            "phrase": phrase,
            "start": start_t,
            "end": max(end_t, start_t + 0.3),
            "words": list(curr)
        })

    # Build ExtendScript
    jsx_lines = [
        "// Auto-generated After Effects Builder by Antigravity",
        "app.beginUndoGroup('Build Faceless Short Composition');",
        "",
        "// 1. Create or verify 1080x1920 9:16 Comp",
        f"var compDuration = {duration:.2f};",
        "var comp = app.project.items.addComp('Faceless Short (9:16)', 1080, 1920, 1.0, compDuration, 30.0);",
        "",
        "// 2. Add Dark Theme Background Solid",
        "var bg = comp.layers.addSolid([0.06, 0.07, 0.09], 'Background Solid', 1080, 1920, 1.0, compDuration);",
        "bg.moveToEnd();",
        "",
        "// 3. Import & Add Mixed Audio Track",
        f"var audioFile = new File('{abs_audio}');",
        "if (audioFile.exists) {",
        "    var importOpt = new ImportOptions(audioFile);",
        "    var audioItem = app.project.importFile(importOpt);",
        "    var audioLayer = comp.layers.add(audioItem);",
        "    audioLayer.name = 'Narration & Sound Effects';",
        "}",
        "",
        "// 4. Add Visual Sound Cue Markers to Comp Timeline",
    ]

    for cue in cues:
        if isinstance(cue, dict):
            t = cue.get("t", 0.0)
            sound = cue.get("type", cue.get("s", "sfx"))
            jsx_lines.append(f"comp.markerProperty.setValueAtTime({t:.2f}, new MarkerValue('{sound}'));")

    jsx_lines.append("")
    jsx_lines.append("// 5. Generate Word-Synced Animated Kinetic Captions")
    jsx_lines.append("var captionFolder = comp.layers;")

    for idx, c in enumerate(chunks):
        phrase_escaped = c['phrase'].replace('\\', '\\\\').replace("'", "\\'").upper()
        start = c['start']
        end = c['end']
        
        jsx_lines.extend([
            f"// Caption chunk #{idx + 1}: {phrase_escaped}",
            f"var textLayer_{idx} = comp.layers.addText('{phrase_escaped}');",
            f"var textProp_{idx} = textLayer_{idx}.property('Source Text');",
            f"var textDoc_{idx} = textProp_{idx}.value;",
            f"textDoc_{idx}.fontSize = 76;",
            f"textDoc_{idx}.fillColor = [1.0, 0.95, 0.2]; // Viral Yellow",
            f"textDoc_{idx}.strokeColor = [0.0, 0.0, 0.0];",
            f"textDoc_{idx}.strokeWidth = 10;",
            f"textDoc_{idx}.strokeOverFill = false;",
            f"textDoc_{idx}.applyStroke = true;",
            f"textDoc_{idx}.justification = ParagraphJustification.CENTER_JUSTIFY;",
            f"textProp_{idx}.setValue(textDoc_{idx});",
            f"textLayer_{idx}.startTime = 0;",
            f"textLayer_{idx}.inPoint = {start:.2f};",
            f"textLayer_{idx}.outPoint = {end:.2f};",
            f"textLayer_{idx}.property('Position').setValue([540, 1420]);",
            f"// Punchy scale pop-in animation",
            f"var scaleProp_{idx} = textLayer_{idx}.property('Scale');",
            f"scaleProp_{idx}.setValueAtTime({start:.2f}, [75, 75, 100]);",
            f"scaleProp_{idx}.setValueAtTime({start + 0.08:.2f}, [110, 110, 100]);",
            f"scaleProp_{idx}.setValueAtTime({start + 0.16:.2f}, [100, 100, 100]);",
            "",
        ])

    jsx_lines.extend([
        "// 6. Save Project File",
        f"var savePath = new File('{output_aep}');",
        "savePath.parent.create();",
        "app.project.save(savePath);",
        "app.endUndoGroup();",
        "$.writeln('AFTER_EFFECTS_PROJECT_BUILT: ' + savePath.fsName);",
    ])

    ae_dir = project_dir / "ae"
    ae_dir.mkdir(parents=True, exist_ok=True)
    jsx_file = ae_dir / "build_project.jsx"
    with open(jsx_file, "w", encoding="utf-8") as f:
        f.write("\n".join(jsx_lines))

    return jsx_file

if __name__ == "__main__":
    target_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()
    out = generate_jsx(target_dir)
    print(f"Generated After Effects Script: {out}")
