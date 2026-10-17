#!/bin/bash
# Illustrator to WhatsApp Standalone Dispatcher
# Can be run from Terminal, AppleScript, macOS Shortcuts, Quick Actions, or Menu Bar

NODE_BIN="/Users/deep/.local/node/bin/node"
if [ ! -x "$NODE_BIN" ]; then
  NODE_BIN=$(which node 2>/dev/null)
fi

SCRIPT_PATH="/Users/deep/.gemini/config/skills/illustrator-export-whatsapp/scripts/run_export_and_send.js"

RECIPIENT="$1"
ARTBOARDS="$2"

# If no recipient passed, ask user via native macOS dialog
if [ -z "$RECIPIENT" ]; then
  INPUT=$(osascript <<EOF
    try
      set dialogResult to display dialog "Send Illustrator Artboards to WhatsApp:

Enter coordinator initial or contact:
• a   -> Design Drop (@Anjali)
• m   -> Design Drop (@Mahir)
• s   -> Design Drop (@Sonal)
• ak  -> Design Drop (@Akshay)
• or custom name/number (e.g. 'vandana', 'a 2,4')" default answer "a" with title "Illustrator → WhatsApp" buttons {"Cancel", "Send"} default button "Send"
      return text returned of dialogResult
    on error
      return ""
    end try
EOF
)
  INPUT=$(echo "$INPUT" | xargs)
  if [ -z "$INPUT" ]; then
    exit 0
  fi
  RECIPIENT="$INPUT"
fi

# Show brief notification that export has started
osascript -e "display notification \"Exporting from Illustrator & sending to WhatsApp ($RECIPIENT)...\" with title \"Illustrator → WhatsApp\""

# Run export and dispatch
CMD=("$NODE_BIN" "$SCRIPT_PATH" "--to" "$RECIPIENT")
if [ -n "$ARTBOARDS" ]; then
  CMD+=("--artboards" "$ARTBOARDS")
fi

OUTPUT=$("${CMD[@]}" 2>&1)
EXIT_CODE=$?

if [ $EXIT_CODE -eq 0 ]; then
  # Parse recipient and count if possible
  SENT_INFO=$(echo "$OUTPUT" | grep -o 'Successfully exported [0-9]* artboard' | head -n 1)
  if [ -z "$SENT_INFO" ]; then
    SENT_INFO="Artboards sent successfully"
  fi
  osascript -e "display notification \"✅ $SENT_INFO to $RECIPIENT!\" with title \"WhatsApp Dispatch Succeeded\""
else
  # Extract error message
  ERR_MSG=$(echo "$OUTPUT" | grep -o '"error":"[^"]*"' | head -n 1 | cut -d'"' -f4)
  if [ -z "$ERR_MSG" ]; then
    ERR_MSG=$(echo "$OUTPUT" | tail -n 2 | tr '\n' ' ')
  fi
  osascript -e "display alert \"WhatsApp Dispatch Error\" message \"$ERR_MSG\" as critical"
fi
