import { runInChromeTab, sleep } from "./account_manager.mjs";

export async function applyOriginalAspectGate(expectedRatioType = "portrait") {
  console.log(`[ASPECT GATE] Applying Original crop for type: ${expectedRatioType}...`);

  // Dismiss Reels OK modal if present
  runInChromeTab(`(() => {
    const ok = Array.from(document.querySelectorAll("button")).find(b => b.innerText.trim() === "OK");
    if (ok) ok.click();
  })()`);
  await sleep(1000);

  // 1. Click Crop selector button
  runInChromeTab(`(() => {
    const svg = document.querySelector("svg[aria-label=\\"Select crop\\"]");
    const btn = svg ? (svg.closest("button") || svg) : null;
    if (btn) {
      btn.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
      btn.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
      btn.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true }));
      btn.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true }));
      btn.click();
    }
  })()`);
  await sleep(1200);

  // 2. Click "Original"
  runInChromeTab(`(() => {
    const el = Array.from(document.querySelectorAll("button, span, div")).find(
      el => el.innerText?.trim() === "Original" && el.children.length === 0
    );
    if (el) {
      const target = el.closest("button") || el.closest("div[role=button]") || el.parentElement;
      target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
      target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
      target.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true }));
      target.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true }));
      target.click();
    }
  })()`);
  await sleep(1500);

  // 3. Programmatic Ratio Gate Verification
  const ratioDataRaw = runInChromeTab(`(() => {
    const v = document.querySelector("div[role=dialog] video");
    if (!v) return JSON.stringify({ error: "NO_VIDEO" });
    const r = v.getBoundingClientRect();
    return JSON.stringify({
      width: r.width,
      height: r.height,
      ratio: (r.width / r.height).toFixed(2)
    });
  })()`).trim();

  const ratioData = JSON.parse(ratioDataRaw);
  console.log(`[ASPECT GATE] Live Aspect Ratio Data:`, ratioData);

  if (ratioData.error) {
    throw new Error(`CRITICAL ABORT: Video preview not found in dialog!`);
  }

  const ratioVal = parseFloat(ratioData.ratio);

  // Strictly block square crop
  if (ratioData.ratio === "1.00" || Math.abs(ratioVal - 1.0) < 0.05) {
    throw new Error(`CRITICAL ABORT: Video is stuck in 1:1 Square crop (${ratioData.ratio})! Zero square uploads allowed.`);
  }

  if (expectedRatioType === "portrait" && ratioVal > 0.8) {
    throw new Error(`CRITICAL ABORT: Expected 9:16 portrait (~0.56) but got ratio ${ratioData.ratio}!`);
  }

  if (expectedRatioType === "widescreen" && ratioVal < 1.3) {
    throw new Error(`CRITICAL ABORT: Expected 16:9 widescreen (~1.78) but got ratio ${ratioData.ratio}!`);
  }

  console.log(`[ASPECT GATE PASSED] Ratio ${ratioData.ratio} verified non-square (${expectedRatioType})!`);
  return ratioData;
}
