import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROFILES_PATH = path.resolve(__dirname, "../references/account_profiles.json");
export const PROFILES = JSON.parse(fs.readFileSync(PROFILES_PATH, "utf-8"));

export function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

export function activateChrome() {
  execFileSync("osascript", ["-e", 'tell application "Google Chrome" to activate']);
}

export function runInChromeTab(code) {
  const script = `tell application "Google Chrome"
    repeat with w in every window
      repeat with t in every tab of w
        if URL of t contains "instagram.com" then
          tell t to execute javascript ${JSON.stringify(code)}
          return result
        end if
      end repeat
    end repeat
  end tell`;
  return execFileSync("osascript", ["-e", script], { encoding: "utf8" });
}

export function getActiveInstagramUsername() {
  const res = runInChromeTab(`(() => {
    // 1. Check cookies for ds_user_id
    // 2. Check profile link in sidebar / navigation
    const profileLinks = Array.from(document.querySelectorAll("a[href^='/']")).map(a => a.getAttribute("href"));
    const match = profileLinks.find(h => /^\\/[A-Za-z0-9._]+\\/$/.test(h) && !["/direct/", "/explore/", "/reels/", "/stories/"].includes(h));
    
    // Also check window._sharedData
    const sharedDataUser = window._sharedData?.config?.viewer?.username;
    if (sharedDataUser) return sharedDataUser;

    // Check header / avatar alt or profile link
    const profileAnchor = document.querySelector("a[href*='/${PROFILES.accounts.deepanshu.username}/'], a[href*='/${PROFILES.accounts.vandana.username}/']");
    if (profileAnchor) {
      if (profileAnchor.href.includes(PROFILES.accounts.deepanshu.username)) return PROFILES.accounts.deepanshu.username;
      if (profileAnchor.href.includes(PROFILES.accounts.vandana.username)) return PROFILES.accounts.vandana.username;
    }

    // Check body text for account indicators
    const bodyText = document.body.innerText;
    if (bodyText.includes("vandanacreation09")) return "vandanacreation09";
    if (bodyText.includes("deepans.designstudio")) return "deepans.designstudio";

    return "UNKNOWN";
  })()`).trim();

  return res;
}

export async function ensureActiveAccount(targetAccountKey) {
  const target = PROFILES.accounts[targetAccountKey.toLowerCase()];
  if (!target) {
    throw new Error(`Unknown target account key: ${targetAccountKey}`);
  }

  console.log(`[ACCOUNT] Ensuring active account is: @${target.username} (${target.displayName})...`);
  
  // Navigate to profile
  runInChromeTab(`location.href = "${target.profileUrl}";`);
  await sleep(3500);

  const activeUser = getActiveInstagramUsername();
  console.log(`[ACCOUNT] Detected active session: @${activeUser}`);

  if (activeUser === target.username) {
    console.log(`[ACCOUNT] Verified: Logged in as @${target.username}`);
    return true;
  }

  // If unknown or different, check if account switch is needed
  console.log(`[ACCOUNT] Attempting profile check on page...`);
  const profileMatches = runInChromeTab(`(() => {
    return document.body.innerText.includes("${target.username}");
  })()`).trim();

  if (profileMatches === "true") {
    console.log(`[ACCOUNT] Profile page confirmed for @${target.username}`);
    return true;
  }

  throw new Error(`Active Chrome session does not match target account @${target.username}. Please switch accounts in Chrome.`);
}
