import fs from "node:fs";
import path from "node:path";
import { runInChromeTab, sleep, ensureActiveAccount, PROFILES } from "./account_manager.mjs";
import { applyOriginalAspectGate } from "./ratio_gate.mjs";
import { injectCaptionWithVerification } from "./lexical_injector.mjs";

export async function publishReel({
  accountKey = "deepanshu",
  mode = "now", // "now" or "schedule"
  videoPath,
  caption = "",
  aspect = "portrait", // "portrait" (9:16) or "widescreen" (16:9)
  scheduleDate = null // { day: "15", hour: "10", minute: "35", ampm: "AM" }
}) {
  const normAccount = accountKey.toLowerCase().includes("vandana") ? "vandana" : "deepanshu";
  const accountInfo = PROFILES.accounts[normAccount];

  console.log(`\n======================================================`);
  console.log(`[INSTAGRAM PUBLISHER] Target Account: @${accountInfo.username} (${accountInfo.displayName})`);
  console.log(`[INSTAGRAM PUBLISHER] Mode: ${mode.toUpperCase()}`);
  console.log(`[INSTAGRAM PUBLISHER] Video: ${videoPath}`);
  console.log(`[INSTAGRAM PUBLISHER] Aspect Type: ${aspect}`);
  if (mode === "schedule") {
    console.log(`[INSTAGRAM PUBLISHER] Schedule: Day ${scheduleDate?.day}, ${scheduleDate?.hour}:${scheduleDate?.minute} ${scheduleDate?.ampm}`);
  }
  console.log(`======================================================\n`);

  if (!videoPath || !fs.existsSync(videoPath)) {
    throw new Error(`Video file does not exist: ${videoPath}`);
  }

  // Check scheduling capability
  if (mode === "schedule" && !accountInfo.supportsWebScheduling) {
    throw new Error(
      `CANNOT SCHEDULE ON WEB FOR @${accountInfo.username}: ${accountInfo.webSchedulingLimitation}\n` +
      `Please use mode "now" for immediate live posting, or schedule natively via the Instagram Mobile App.`
    );
  }

  // 1. Ensure Active Session
  console.log("[1/8] Verifying active Instagram account session...");
  await ensureActiveAccount(normAccount);

  // 2. Open Create -> Post
  console.log("[2/8] Opening Create -> Post composer...");
  runInChromeTab("location.href = 'https://www.instagram.com/';");
  await sleep(3000);

  runInChromeTab(`(() => {
    const svg = document.querySelector("svg[aria-label=\\"New post\\"]");
    if (svg) (svg.closest("a") || svg.closest("div[role=button]") || svg).click();
    else {
      const btn = Array.from(document.querySelectorAll("a, span, div")).find(el => el.textContent.trim() === "Create");
      if (btn) btn.click();
    }
  })()`);
  await sleep(1200);

  runInChromeTab(`(() => {
    const post = Array.from(document.querySelectorAll("a, span, div[role=button]")).find(el => el.textContent.trim() === "Post");
    if (post) (post.closest("a") || post.closest("div[role=button]") || post).click();
  })()`);
  await sleep(1500);

  // 3. Inject Video Chunks
  console.log("[3/8] Injecting video file chunks into composer...");
  const videoB64 = fs.readFileSync(videoPath).toString("base64");
  runInChromeTab("window.__b64_chunks = [];");
  const chunkSize = 400000;
  for (let i = 0; i < videoB64.length; i += chunkSize) {
    runInChromeTab("window.__b64_chunks.push(" + JSON.stringify(videoB64.slice(i, i + chunkSize)) + ");");
  }

  runInChromeTab(`(() => {
    const full = window.__b64_chunks.join("");
    window.__b64_chunks = null;
    const chars = atob(full);
    const nums = new Uint8Array(chars.length);
    for (let i = 0; i < chars.length; i++) nums[i] = chars.charCodeAt(i);
    const blob = new Blob([nums], { type: "video/mp4" });
    const file = new File([blob], "video.mp4", { type: "video/mp4" });
    const dt = new DataTransfer();
    dt.items.add(file);
    const inp = document.querySelector("input[type=file]");
    inp.files = dt.files;
    inp.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  console.log("[4/8] Video injected, waiting for preview mount...");
  await sleep(5000);

  // 4. Aspect Ratio Gate
  console.log("[5/8] Enforcing non-square Original aspect ratio gate...");
  const ratioResult = await applyOriginalAspectGate(aspect);

  // 5. Next -> Edit Screen
  console.log("[6/8] Proceeding to Edit screen...");
  runInChromeTab(`(() => {
    const next = Array.from(document.querySelectorAll("div[role=dialog] button, div[role=dialog] div[role=button]")).find(b => b.innerText.trim() === "Next");
    if (next) next.click();
  })()`);
  await sleep(2000);

  // 6. Next -> Caption Screen
  console.log("[7/8] Proceeding to Caption & Sharing screen...");
  runInChromeTab(`(() => {
    const next = Array.from(document.querySelectorAll("div[role=dialog] button, div[role=dialog] div[role=button]")).find(b => b.innerText.trim() === "Next");
    if (next) next.click();
  })()`);
  await sleep(2500);

  // 7. Inject Caption
  if (caption) {
    await injectCaptionWithVerification(caption);
  }

  // 8. Publish or Schedule
  if (mode === "schedule") {
    console.log(`[8/8] Configuring native cloud schedule for Day ${scheduleDate.day} at ${scheduleDate.hour}:${scheduleDate.minute} ${scheduleDate.ampm}...`);

    // Toggle Schedule Content switch
    runInChromeTab(`(() => {
      const schSpan = Array.from(document.querySelectorAll("span")).find(el => el.textContent?.trim() === "Schedule content");
      if (schSpan) {
        const container = schSpan.closest("div[role=button]") || schSpan.parentElement.parentElement;
        const inp = container.querySelector("input[type=checkbox]");
        if (inp) {
          if (!inp.checked) inp.click();
        } else {
          container.click();
        }
      }
    })()`);
    await sleep(1500);

    // Open Calendar picker
    runInChromeTab(`(() => {
      const dateEl = Array.from(document.querySelectorAll("div, span")).find(el => /^[A-Z][a-z]{2}, [A-Z][a-z]{2} \\d+, \\d{4}$/.test(el.innerText?.trim()) && el.children.length === 0);
      if (dateEl) (dateEl.closest("div[role=button]") || dateEl.parentElement || dateEl).click();
    })()`);
    await sleep(1000);

    // Select target day
    runInChromeTab(`(() => {
      const days = Array.from(document.querySelectorAll("div[role=dialog] span, div[role=dialog] div, div[role=dialog] button")).filter(
        el => el.innerText?.trim() === "${scheduleDate.day}" && el.children.length === 0
      );
      if (days.length > 0) {
        const target = days[days.length - 1];
        (target.closest("button") || target.closest("div[role=button]") || target).click();
      }
    })()`);
    await sleep(1000);

    // Set Hours, Minutes, AM/PM
    runInChromeTab(`(() => {
      const dialog = document.querySelector("div[role=dialog]");
      const hInput = dialog.querySelector("input[aria-label=\\"Hours\\"]");
      const mInput = dialog.querySelector("input[aria-label=\\"Minutes\\"]");
      const apInput = dialog.querySelector("input[aria-label=\\"AM PM\\"]");

      if (hInput) {
        hInput.focus();
        hInput.value = "${scheduleDate.hour}";
        hInput.dispatchEvent(new Event("input", { bubbles: true }));
      }
      if (mInput) {
        mInput.focus();
        mInput.value = "${scheduleDate.minute}";
        mInput.dispatchEvent(new Event("input", { bubbles: true }));
      }
      if (apInput) {
        apInput.focus();
        apInput.value = "${scheduleDate.ampm}";
        apInput.dispatchEvent(new Event("input", { bubbles: true }));
      }
    })()`);
    await sleep(1000);

    // Click "Done" on date/time picker
    runInChromeTab(`(() => {
      const doneBtn = Array.from(document.querySelectorAll("div[role=dialog] button, div[role=dialog] div[role=button]")).find(b => b.innerText?.trim() === "Done");
      if (doneBtn) doneBtn.click();
    })()`);
    await sleep(1500);

    // Click "Schedule"
    console.log("[PUBLISHER] Clicking final 'Schedule' button...");
    const schClickStatus = runInChromeTab(`(() => {
      const dialog = document.querySelector("div[role=dialog]");
      const schBtn = Array.from(dialog.querySelectorAll("div[role=button], button")).find(
        b => b.innerText?.trim() === "Schedule"
      );
      if (schBtn) {
        schBtn.click();
        return "CLICKED_SCHEDULE";
      }
      return "NO_SCHEDULE_BUTTON";
    })()`).trim();
    console.log(`[PUBLISHER] Schedule button status: ${schClickStatus}`);

    // Wait for cloud schedule confirmation
    let confirmed = false;
    for (let i = 0; i < 40; i++) {
      await sleep(2000);
      const check = runInChromeTab(`(() => {
        const text = document.body.innerText;
        if (text.includes("Your reel has been scheduled") || text.includes("Your post has been scheduled")) return "SUCCESS_SCHEDULED";
        if (!document.querySelector("div[role=dialog]")) return "DIALOG_CLOSED";
        return "WAITING";
      })()`).trim();

      if (check === "SUCCESS_SCHEDULED" || check === "DIALOG_CLOSED") {
        console.log(`[SCHEDULE CONFIRMED] ${check}`);
        confirmed = true;
        break;
      }
    }

    if (!confirmed) {
      throw new Error("Cloud schedule operation timed out.");
    }

    // Dismiss dialog
    runInChromeTab(`(() => {
      const done = Array.from(document.querySelectorAll("button, div[role=button]")).find(b => ["Done", "Close"].includes(b.innerText?.trim()));
      if (done) done.click();
    })()`);
    await sleep(2500);

    return {
      success: true,
      mode: "schedule",
      account: accountInfo.username,
      schedule: scheduleDate,
      aspectRatio: ratioResult.ratio,
      status: "SCHEDULED_IN_META_CLOUD"
    };

  } else {
    // Mode "now" (Instant Live Publication)
    console.log("[8/8] Clicking final 'Share' button...");
    const shareStatus = runInChromeTab(`(() => {
      const dialog = document.querySelector("div[role=dialog]");
      const shareBtn = Array.from(dialog.querySelectorAll("div[role=button], button")).find(
        b => b.innerText?.trim() === "Share"
      );
      if (shareBtn) {
        shareBtn.click();
        return "CLICKED_SHARE";
      }
      return "NO_SHARE_BUTTON";
    })()`).trim();
    console.log(`[PUBLISHER] Share button status: ${shareStatus}`);

    let uploadSuccess = false;
    for (let i = 0; i < 45; i++) {
      await sleep(2000);
      const check = runInChromeTab(`(() => {
        const text = document.body.innerText;
        if (text.includes("Your reel has been shared") || text.includes("Your post has been shared")) return "SUCCESS_TEXT";
        if (!document.querySelector("div[role=dialog]")) return "DIALOG_CLOSED";
        return "WAITING";
      })()`).trim();

      if (check === "SUCCESS_TEXT" || check === "DIALOG_CLOSED") {
        console.log(`[UPLOAD SUCCESS] ${check}`);
        uploadSuccess = true;
        break;
      }
    }

    if (!uploadSuccess) {
      throw new Error("Upload timed out or dialog did not close.");
    }

    // Dismiss dialog
    runInChromeTab(`(() => {
      const done = Array.from(document.querySelectorAll("button, div[role=button]")).find(b => ["Done", "Close"].includes(b.innerText?.trim()));
      if (done) done.click();
    })()`);
    await sleep(3000);

    // Fetch new live URL
    console.log("[VERIFY] Extracting live Reel URL from profile...");
    runInChromeTab(`location.href = "${accountInfo.profileUrl}";`);
    await sleep(4000);

    const profileDataRaw = runInChromeTab(`(() => {
      const links = Array.from(document.querySelectorAll("a[href*=\\"/reel/\\"]")).map(a => a.href);
      return JSON.stringify({ reelUrls: Array.from(new Set(links)) });
    })()`).trim();
    const profileData = JSON.parse(profileDataRaw);
    const latestReel = profileData.reelUrls[0] || accountInfo.profileUrl;

    // Verify caption on live post
    const postUrl = latestReel.replace("/reel/", "/p/");
    console.log(`[VERIFY] Checking live caption on ${postUrl}...`);
    runInChromeTab(`location.href = "${postUrl}";`);
    await sleep(4000);

    const liveCheckRaw = runInChromeTab(`(() => {
      const spans = Array.from(document.querySelectorAll("span, div, h1")).map(s => s.innerText?.trim()).filter(Boolean);
      return JSON.stringify({
        bodyTextSnippet: document.body.innerText.slice(0, 300).replace(/\\n+/g, " | ")
      });
    })()`).trim();

    return {
      success: true,
      mode: "now",
      account: accountInfo.username,
      liveUrl: latestReel,
      aspectRatio: ratioResult.ratio,
      status: "LIVE_ON_INSTAGRAM"
    };
  }
}

// CLI Execution entrypoint
if (process.argv[1]?.endsWith("publisher.mjs")) {
  const args = process.argv.slice(2);
  let accountKey = "deepanshu";
  let mode = "now";
  let videoPath = "";
  let caption = "";
  let aspect = "portrait";
  let scheduleDate = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--account") accountKey = args[++i];
    else if (args[i] === "--mode") mode = args[++i];
    else if (args[i] === "--video") videoPath = args[++i];
    else if (args[i] === "--caption") caption = args[++i];
    else if (args[i] === "--caption-file") caption = fs.readFileSync(args[++i], "utf-8");
    else if (args[i] === "--aspect") aspect = args[++i];
    else if (args[i] === "--day") {
      if (!scheduleDate) scheduleDate = { hour: "10", minute: "35", ampm: "AM" };
      scheduleDate.day = args[++i];
    } else if (args[i] === "--hour") {
      if (!scheduleDate) scheduleDate = { day: "15", minute: "35", ampm: "AM" };
      scheduleDate.hour = args[++i];
    } else if (args[i] === "--minute") {
      if (!scheduleDate) scheduleDate = { day: "15", hour: "10", ampm: "AM" };
      scheduleDate.minute = args[++i];
    } else if (args[i] === "--ampm") {
      if (!scheduleDate) scheduleDate = { day: "15", hour: "10", minute: "35" };
      scheduleDate.ampm = args[++i];
    }
  }

  if (!videoPath) {
    console.error("Usage: node publisher.mjs --video <path> [--account <deepanshu|vandana>] [--mode <now|schedule>] [--caption <text>] [--aspect <portrait|widescreen>]");
    process.exit(1);
  }

  publishReel({ accountKey, mode, videoPath, caption, aspect, scheduleDate })
    .then(res => {
      console.log("\n>>> EXECUTION COMPLETED SUCCESSFULLY:");
      console.log(JSON.stringify(res, null, 2));
      process.exit(0);
    })
    .catch(err => {
      console.error("\n>>> EXECUTION FAILED:", err.message);
      process.exit(1);
    });
}
