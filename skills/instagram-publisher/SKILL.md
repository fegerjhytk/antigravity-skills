---
name: instagram-publisher
description: >-
  Interactive Instagram commercial publisher and scheduler for Deepanshu (@deepans.designstudio)
  and Vandana Creation (@vandanacreation09). Supports immediate live posting or native Meta cloud
  calendar scheduling, enforces strict non-square aspect ratio gates (9:16 portrait and 16:9 widescreen),
  and guarantees Lexical caption injection via verified native clipboard paste.
triggers:
  - "upload to instagram"
  - "publish reel to instagram"
  - "schedule instagram video"
  - "schedule video on instagram"
  - "post to deepanshu"
  - "post to vandana creation"
  - "upload to vandana"
  - "instagram upload skill"
  - "/instagram-publisher"
---

# Instagram Publisher Skill (`instagram-publisher`)

This skill automates commercial product Reel publishing and scheduling on Instagram across multiple accounts with interactive user confirmation, strict aspect ratio enforcement, and verified caption delivery.

---

## 1. Interactive User Questionnaire

Whenever this skill is triggered without full parameters, **YOU MUST INTERACTIVELY ASK** the user to specify their requirements before running the upload pipeline:

### Question 1: Target Account
* **Option A**: `Deepanshu Design Studio (@deepans.designstudio)` — Creator/Design account (Supports both native web cloud scheduling and immediate posting).
* **Option B**: `Vandana Creation (@vandanacreation09)` — Business account (Immediate posting 100% supported on web; scheduling requires Mobile App as desktop web returns 404).

### Question 2: Publishing Mode
* **Option A**: `Post Now` — Immediately upload and publish live to Instagram.
* **Option B**: `Schedule for Later` — Schedule via Instagram's native cloud calendar for an upcoming date and time.
  > [!NOTE]
  > If the user selects **Vandana Creation** + **Schedule for Later**, explicitly inform the user that desktop web returns 404 for `/scheduled_content/` on this account, and offer to either **Post Now** directly or organize the files for 1-click mobile scheduling.

### Question 3: Schedule Date & Time (If Scheduling)
* Specify the target Day of the month, Hour, Minute, and AM/PM (e.g. Day 15, 10:35 AM).

### Question 4: Aspect Ratio Gate
* **Option A**: `Original 9:16 Portrait` — For vertical Reels (`720x1280` or `1080x1920`, nominal ratio `0.56`).
* **Option B**: `Original 16:9 Widescreen` — For cinematic landscape product showcases (nominal ratio `1.78`).
* **Strict Rule**: Square (`1:1`) uploads are strictly prohibited and programmatically blocked.

### Question 5: Caption & Hashtag Theme
* **Option A**: `AI Product Video & Generative Motion` — Emphasizes prompt-to-video synthesis, neural rendering, cinematic camera dynamics, and AI commercial aesthetics.
* **Option B**: `Industrial Product & Specs Focus` — Emphasizes technical specifications, engineering quality, thermal performance, and durability.
* **Option C**: `Custom Caption` — User-supplied caption text.

---

## 2. Programmatic Execution CLI

Once all parameters are confirmed, execute the unified publisher script:

```bash
node /Users/admin/.gemini/config/skills/instagram-publisher/scripts/publisher.mjs \
  --account "<deepanshu|vandana>" \
  --mode "<now|schedule>" \
  --video "/path/to/video.mp4" \
  --aspect "<portrait|widescreen>" \
  --caption "Your formatted caption here..."
```

For scheduled publishing (e.g. Deepanshu):
```bash
node /Users/admin/.gemini/config/skills/instagram-publisher/scripts/publisher.mjs \
  --account "deepanshu" \
  --mode "schedule" \
  --video "/path/to/video.mp4" \
  --aspect "portrait" \
  --day "15" \
  --hour "10" \
  --minute "35" \
  --ampm "AM" \
  --caption "Your formatted caption here..."
```

---

## 3. Mandatory Safety & Reliability Gates

1. **Active Chrome Session Check**:
   - The publisher verifies that Google Chrome is open and logged into the targeted profile (`account_manager.mjs`).
2. **Programmatic Aspect Ratio Gate**:
   - Before proceeding past Screen 1, the script clicks `Crop` $\rightarrow$ `Original` and measures the live `<video>` bounding box (`ratio_gate.mjs`).
   - If ratio is `1.00` (square), execution is immediately halted.
3. **Lexical Editor Caption Injection**:
   - Meta's Lexical editor ignores synthetic JavaScript events (`isTrusted: false`).
   - The script copies the caption via `pbcopy`, gives native focus to the editor via `pointerdown`/`mousedown`, and dispatches macOS AppleScript keystrokes (`Cmd+A` $\rightarrow$ `Cmd+V` $\rightarrow$ `blur`).
   - It checks the live DOM character counter (`counter >= 50`). If unverified after 4 attempts, it aborts **before** clicking Share, guaranteeing zero missing captions.
4. **Post-Publish Verification**:
   - For live uploads, the script navigates to the live post page (`/p/<shortcode>/`) and confirms the presence of the caption in the post body.
