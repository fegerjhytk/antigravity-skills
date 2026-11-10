#!/bin/bash
# Dual-Engine Short Generator: Choose between Headless (Chrome/FFmpeg) or Adobe After Effects
# Usage:
#   bash generate_short.sh <project_folder> [--headless] [--ae] [--open]
set -eu

export PATH="$HOME/.local/bin:$PATH"
SKILL_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PY="$SKILL_ROOT/scripts/py"

PROJECT="${1:-}"
if [ -z "$PROJECT" ] || [ ! -d "$PROJECT" ]; then
  echo "Usage: $0 <project_path> [--headless | --ae] [--open]"
  echo "Examples:"
  echo "  $0 ~/faceless-shorts/sample-test --headless"
  echo "  $0 ~/faceless-shorts/sample-test --ae --open"
  exit 1
fi

shift
MODE="headless"
OPEN_AE=0

while [ $# -gt 0 ]; do
  case "$1" in
    --headless) MODE="headless"; shift ;;
    --ae|--after-effects) MODE="ae"; shift ;;
    --open) OPEN_AE=1; shift ;;
    *) echo "Unknown option: $1"; exit 1 ;;
  esac
done

cd "$PROJECT"
echo "=== Step 1: Synthesizing Voice (Kokoro) ==="
"$PY" "$SKILL_ROOT/scripts/voice.py" .

echo "=== Step 2: Timestamp Alignment (Whisper) ==="
"$PY" "$SKILL_ROOT/scripts/words.py" .

echo "=== Step 3: Sound Cue Extraction & Mix ==="
node tools/capture.mjs cues
"$PY" tools/mix.py .

if [ "$MODE" = "headless" ]; then
  echo "=== Step 4: Rendering via Headless Engine (Chrome + FFmpeg) ==="
  node tools/capture.mjs video renders/headless_render.mp4 --draft
  echo ""
  echo "✅ Headless Render Complete: $PROJECT/renders/headless_render.mp4"
elif [ "$MODE" = "ae" ]; then
  echo "=== Step 4: Generating Adobe After Effects Project ==="
  python3 "$SKILL_ROOT/tools/export_ae.py" "$PROJECT"
  
  JSX_PATH="$PROJECT/ae/build_project.jsx"
  echo "ExtendScript created at: $JSX_PATH"

  if [ $OPEN_AE -eq 1 ]; then
    echo "Launching Adobe After Effects with project..."
    osascript -e "tell application id \"com.adobe.AfterEffects.application\" to activate" \
              -e "tell application id \"com.adobe.AfterEffects.application\" to DoScriptFile POSIX file \"$JSX_PATH\""
    echo "✅ Adobe After Effects 2026 opened and composition built!"
  else
    echo "To open in After Effects GUI, run:"
    echo "  osascript -e 'tell application id \"com.adobe.AfterEffects.application\" to DoScriptFile POSIX file \"$JSX_PATH\"'"
    echo "To render via aerender (after saving .aep), run:"
    echo "  /Applications/Adobe\ After\ Effects\ 2026/aerender -project \"$PROJECT/renders/faceless_short.aep\" -comp \"Faceless Short (9:16)\" -output \"$PROJECT/renders/ae_render.mp4\""
  fi
fi
