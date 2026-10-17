import { execFileSync, spawnSync } from "node:child_process";
import { runInChromeTab, sleep } from "./account_manager.mjs";

export async function injectCaptionWithVerification(caption) {
  if (!caption || !caption.trim()) {
    console.log("[LEXICAL INJECTOR] No caption provided, skipping injection.");
    return { verified: true, count: 0 };
  }

  console.log("[LEXICAL INJECTOR] Injecting caption into Lexical editor via native OS clipboard paste...");
  let verified = false;
  let finalCount = 0;

  for (let attempt = 1; attempt <= 4; attempt++) {
    // 1. Put caption on system clipboard
    spawnSync("pbcopy", { input: caption.trim() + "\n", encoding: "utf8" });

    // 2. Focus editor and select all contents
    runInChromeTab(`(() => {
      const el = document.querySelector("div[role=dialog] div[contenteditable=true]");
      if (el) {
        el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
        el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
        el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
        el.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
        el.focus();
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    })()`);
    await sleep(500);

    // 3. Bring Chrome to front and send native Cmd+A -> Cmd+V
    const pasteScript = `tell application "Google Chrome" to activate
    delay 0.4
    tell application "System Events"
      keystroke "a" using command down
      delay 0.15
      keystroke "v" using command down
    end tell`;
    execFileSync("osascript", ["-e", pasteScript]);
    await sleep(1500);

    // 4. Blur editor to commit Lexical AST and dismiss hashtag dropdowns
    runInChromeTab(`(() => {
      const el = document.querySelector("div[role=dialog] div[contenteditable=true]");
      if (el) el.blur();
    })()`);
    await sleep(800);

    // 5. Verify character counter in DOM
    const statusRaw = runInChromeTab(`(() => {
      const dialog = document.querySelector("div[role=dialog]");
      if (!dialog) return JSON.stringify({ error: "NO_DIALOG" });
      const text = dialog.innerText || "";
      const m = text.match(/(\\d+)\\/2,200/);
      return JSON.stringify({
        counter: m ? parseInt(m[1], 10) : 0
      });
    })()`).trim();

    const status = JSON.parse(statusRaw);
    console.log(`[LEXICAL INJECTOR] Attempt ${attempt}: Registered ${status.counter}/2,200 characters.`);

    if (status.counter >= 50) {
      verified = true;
      finalCount = status.counter;
      console.log(`[LEXICAL INJECTOR PASSED] Caption successfully registered (${finalCount} characters)!`);
      break;
    }
    await sleep(1000);
  }

  if (!verified) {
    throw new Error(`CRITICAL ABORT: Caption failed to register in Lexical editor (${finalCount}/2,200 chars). Halting upload to prevent missing caption.`);
  }

  return { verified: true, count: finalCount };
}
