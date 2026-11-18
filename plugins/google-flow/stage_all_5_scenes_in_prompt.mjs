import { chromium } from 'playwright-core';
import path from 'node:path';

const ARTIFACT_DIR = '/Users/admin/.gemini/antigravity/brain/60421c62-5098-418f-8bd9-00583ce03e95/storyboard_assets';

const FULL_5_SCENE_PROMPT = `Scene 1 (0-3s): Wide 35mm anamorphic establishing shot of the ancient flooded stone observatorium at twilight, submerged bronze astrolabes glowing softly in turquoise tidal water. Scene 2 (3-6s): Low-angle tracking shot of explorer Kaelen Vance wading knee-deep in his charcoal canvas duster, holding a glowing brass lantern to inspect astrological wall glyphs. Scene 3 (6-9s): Macro Dutch-tilt shot of colossal submerged bronze cogwheels interlocking and rotating with rising air bubbles. Scene 4 (9-12s): Medium close-up on Kaelen's weathered face reflecting warm lantern light as he speaks: "It's aligning, after all this time. The ancient gears still remember their purpose." Scene 5 (12-15s): High-angle crane pedestal rising as a beam of twilight starlight pierces the rotunda dome, revealing the floating celestial crystal relic above the pool as he says: "Now we find what they were hiding." Photorealistic, cinematic lighting, 24fps motion.`;

async function stage() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();
  await page.keyboard.press('Escape');

  // 1. Verify Video Mode (Omni 1.2 Flash, 16:9, 15s)
  const trigger = await page.$('button[aria-label="Settings trigger"]');
  if (trigger) {
    const text = await trigger.innerText();
    console.log('Current trigger:', text);
    if (!text.toLowerCase().includes('video')) {
      console.log('Setting to Video mode...');
      await trigger.click();
      await page.waitForTimeout(500);

      const vidBtn = await page.$('.cdk-overlay-pane mat-button-toggle:has-text("Video") button');
      if (vidBtn) await vidBtn.click();
      await page.waitForTimeout(400);

      const r169 = await page.$('.cdk-overlay-pane mat-button-toggle:has-text("16:9") button');
      if (r169) await r169.click();

      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
    }
  }

  // 2. Clear ProseMirror prompt bar
  const pm = await page.$('div.ProseMirror[contenteditable="true"]');
  if (!pm) throw new Error('ProseMirror not found');
  await pm.click();
  await page.waitForTimeout(200);
  await page.keyboard.press('Meta+A');
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(200);

  // 3. Add Character ingredient using @ shortcut
  console.log('Using @ shortcut to attach Kaelen Vance...');
  await page.keyboard.type('@');
  await page.waitForTimeout(800);

  const kaelenItem = await page.$('.cdk-overlay-pane mat-list-item:has-text("Kaelen Vance"), .cdk-overlay-pane [role="listitem"]:has-text("Kaelen Vance")');
  if (kaelenItem) {
    await kaelenItem.click();
    console.log('Selected Kaelen Vance from @ mention!');
    await page.waitForTimeout(600);
  } else {
    // Fallback: click Add to prompt in overlay
    const addCharBtn = await page.$('.cdk-overlay-pane button:has-text("Add to prompt")');
    if (addCharBtn) {
      await addCharBtn.click();
      console.log('Clicked Add to prompt for character.');
      await page.waitForTimeout(600);
    }
    await page.keyboard.press('Escape');
  }

  // 4. Insert the full 5-scene prompt after the character chip
  console.log('Inserting full 5-scene multi-shot prompt into bar...');
  const promptBox = await page.$('div.ProseMirror[contenteditable="true"]');
  if (promptBox) {
    await promptBox.click();
    await page.waitForTimeout(200);
    await page.keyboard.press('End');
    await page.keyboard.press('Space');
    await page.keyboard.insertText(FULL_5_SCENE_PROMPT);
    await page.waitForTimeout(800);
  }

  // 5. Inspect staged state
  const stagedState = await page.evaluate(() => {
    const pm = document.querySelector('.ProseMirror');
    const trigger = document.querySelector('button[aria-label="Settings trigger"]');
    const startBtn = document.querySelector('button[aria-label="Start generation"]');
    return {
      triggerText: trigger ? trigger.innerText : '',
      promptText: pm ? pm.innerText : '',
      startBtnDisabled: startBtn ? startBtn.disabled : null
    };
  });

  console.log('STAGED STATE:', JSON.stringify(stagedState, null, 2));

  // 6. Save screenshot of the staged prompt box (DO NOT CLICK GENERATE)
  const screenshotPath = path.join(ARTIFACT_DIR, 'GoogleFlow_All_5_Scenes_Staged.png');
  await page.screenshot({ path: screenshotPath });
  console.log('Saved screenshot of staged prompt to:', screenshotPath);

  await browser.close();
}

stage().catch(console.error);
