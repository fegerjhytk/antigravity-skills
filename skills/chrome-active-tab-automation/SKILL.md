---
name: chrome-active-tab-automation
description: Automate, inspect, and interact with live, active Google Chrome tabs on macOS using AppleScript, injected JavaScript, and native OS events without third-party browser drivers. Use when interacting with authenticated user sessions, bypassing bot gates, or driving web apps directly.
---

# Chrome Active Tab Automation (macOS)

Use this pattern to interact directly with an already-open, authenticated Google Chrome session on macOS. It bypasses bot protections, uses existing login cookies, and requires no WebDriver/Puppeteer setup.

---

## 1. Mandatory Prerequisites & Chrome Settings

Before running AppleScript commands inside Chrome, these settings must be verified:

1. **Enable Apple Events in Chrome**:
   - In Google Chrome menu bar, go to:
     **`View` > `Developer` > `Allow JavaScript from Apple Events`** (Ensure it is **checked**).
   - *Why*: Without this enabled, Chrome blocks all `execute javascript` AppleScript calls with a security error.

2. **macOS System Permissions**:
   - **System Settings > Privacy & Security > Automation**: Allow your terminal / runner application to control **Google Chrome** and **System Events**.
   - **System Settings > Privacy & Security > Accessibility**: Enabled if using native mouse clicks or keystroke injection.

---

## 2. Core JavaScript Execution Helper

Run this function in Node.js / JavaScript to execute arbitrary code inside any open tab matching a target URL domain:

```javascript
import { execFileSync } from "node:child_process";

/**
 * Executes a snippet of JavaScript inside the active or matching Chrome tab
 * and returns the string result.
 */
export function runInChromeTab(code, matchDomain = "instagram.com") {
  const script = `tell application "Google Chrome"
    repeat with w in every window
      repeat with t in every tab of w
        if URL of t contains "${matchDomain}" then
          tell t to execute javascript ${JSON.stringify(code)}
          return result
        end if
      end repeat
    end repeat
  end tell`;
  return execFileSync("osascript", ["-e", script], { encoding: "utf8" }).trim();
}

/**
 * Checks if a tab matching the target domain is currently open in Chrome.
 */
export function isChromeTabOpen(matchDomain = "instagram.com") {
  const script = `tell application "Google Chrome"
    repeat with w in every window
      repeat with t in every tab of w
        if URL of t contains "${matchDomain}" then
          return "YES"
        end if
      end repeat
    end repeat
  end tell
  return "NO"`;
  try {
    const res = execFileSync("osascript", ["-e", script], { encoding: "utf8" }).trim();
    return res === "YES";
  } catch {
    return false;
  }
}
```

---

## 3. Advanced Interaction Recipes

### A. Rich-Text & React Input Injection (Bypassing `isTrusted: false`)
Modern web apps (Meta Lexical, Draft.js, Notion, Slack) ignore synthetic JS `input` events. Use OS clipboard and native keystrokes:

```javascript
import { execFileSync, spawnSync } from "node:child_process";

export function typeViaSystemPaste(targetSelector, text) {
  // 1. Copy text to system clipboard
  spawnSync("pbcopy", { input: text, encoding: "utf8" });

  // 2. Focus the input or contenteditable element in the page
  runInChromeTab(`(() => {
    const el = document.querySelector(${JSON.stringify(targetSelector)});
    if (el) {
      el.focus();
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
  })()`);

  // 3. Fire real macOS Command+V keystroke via System Events
  const pasteScript = `tell application "Google Chrome" to activate
  delay 0.15
  tell application "System Events"
    keystroke "a" using command down
    delay 0.05
    keystroke "v" using command down
  end tell`;
  execFileSync("osascript", ["-e", pasteScript]);
}
```

### B. Attaching Local Files to `<input type="file">`
Because AppleScript cannot directly pass file descriptors, transfer the file in base64 chunks into tab memory, then construct a DOM `DataTransfer` file list:

```javascript
import fs from "node:fs";

export function uploadFileToChrome(filePath, inputSelector = "input[type=file]") {
  const fileB64 = fs.readFileSync(filePath).toString("base64");
  const chunkSize = 400000; // 400KB chunks avoid OS command-line ARG_MAX buffer errors

  runInChromeTab("window.__b64_chunks = [];");
  for (let i = 0; i < fileB64.length; i += chunkSize) {
    const slice = fileB64.slice(i, i + chunkSize);
    runInChromeTab(`window.__b64_chunks.push(${JSON.stringify(slice)});`);
  }

  runInChromeTab(`(() => {
    const full = window.__b64_chunks.join("");
    window.__b64_chunks = null;
    const chars = atob(full);
    const nums = new Uint8Array(chars.length);
    for (let i = 0; i < chars.length; i++) nums[i] = chars.charCodeAt(i);
    const blob = new Blob([nums], { type: "application/octet-stream" });
    const file = new File([blob], "upload_file", { type: "application/octet-stream" });
    const dt = new DataTransfer();
    dt.items.add(file);
    const inp = document.querySelector(${JSON.stringify(inputSelector)});
    if (inp) {
      inp.files = dt.files;
      inp.dispatchEvent(new Event("change", { bubbles: true }));
    }
  })()`);
}
```

### C. Low-Level Hardware Click (CoreGraphics / Swift)
When custom Canvas/SVG controls do not register DOM `.click()` events, calculate the element's screen coordinates and trigger a true hardware event:

```javascript
export function hardwareClick(screenX, screenY) {
  execFileSync("osascript", ["-e", 'tell application "Google Chrome" to activate']);
  const swiftCode = `
import Foundation
import CoreGraphics
let pt = CGPoint(x: ${screenX}, y: ${screenY})
let move = CGEvent(mouseEventSource: nil, mouseType: .mouseMoved, mouseCursorPosition: pt, mouseButton: .left)
let down = CGEvent(mouseEventSource: nil, mouseType: .leftMouseDown, mouseCursorPosition: pt, mouseButton: .left)
let up = CGEvent(mouseEventSource: nil, mouseType: .leftMouseUp, mouseCursorPosition: pt, mouseButton: .left)
move?.post(tap: .cghidEventTap)
usleep(50000)
down?.post(tap: .cghidEventTap)
usleep(100000)
up?.post(tap: .cghidEventTap)
`;
  execFileSync("swift", ["-e", swiftCode]);
}
```
