import { chromium } from 'playwright-core';
import path from 'node:path';

const ARTIFACT_DIR = '/Users/admin/.gemini/antigravity/brain/60421c62-5098-418f-8bd9-00583ce03e95/storyboard_assets';

async function run() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  console.log('1. Adding Kaelen Vance ingredient to prompt...');
  const addCharBtn = await page.$('.cdk-overlay-pane button:has-text("Add to prompt")');
  if (addCharBtn) {
    await addCharBtn.click();
    console.log('Added Kaelen Vance to prompt!');
    await page.waitForTimeout(1000);
  }

  // 2. Open ingredients menu again to add Scene Plate image
  console.log('2. Opening ingredients menu for Scene plate...');
  const ingBtn = await page.$('button[aria-label="Add ingredients to the prompt box"]');
  if (ingBtn) {
    await ingBtn.click();
    await page.waitForTimeout(800);

    // Click Images in side nav
    const imgNav = await page.$('.cdk-overlay-pane mat-list-item:has-text("Images")');
    if (imgNav) {
      console.log('Clicking Images category...');
      await imgNav.click();
      await page.waitForTimeout(1000);

      // Find the first scene image (Sunken Observatorium) and click Add to prompt
      const addImgBtn = await page.$('.cdk-overlay-pane button:has-text("Add to prompt"), .cdk-overlay-pane [role="gridcell"]');
      if (addImgBtn) {
        await addImgBtn.click();
        console.log('Selected scene plate!');
        await page.waitForTimeout(500);

        const confirmAdd = await page.$('.cdk-overlay-pane button:has-text("Add to prompt")');
        if (confirmAdd) {
          await confirmAdd.click();
          console.log('Confirmed adding Scene plate to prompt!');
          await page.waitForTimeout(800);
        }
      }
    }
  }

  // Close overlay if still open
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 3. Configure Video Mode (Omni 1.2 Flash, 16:9, x1)
  console.log('3. Ensuring Video mode is selected...');
  const trigger = await page.$('button[aria-label="Settings trigger"]');
  if (trigger) {
    const text = await trigger.innerText();
    if (!text.toLowerCase().includes('video') && !text.includes('Omni')) {
      await trigger.click();
      await page.waitForTimeout(500);

      await page.evaluate(() => {
        const toggles = Array.from(document.querySelectorAll('mat-button-toggle, [role="tab"], button'));
        const vid = toggles.find(t => t.innerText && t.innerText.trim().includes('Video'));
        if (vid) (vid.querySelector('button') || vid).click();
      });
      await page.waitForTimeout(300);

      await page.evaluate(() => {
        const toggles = Array.from(document.querySelectorAll('mat-button-toggle, [role="tab"], button'));
        const r169 = toggles.find(t => t.innerText && t.innerText.includes('16:9'));
        if (r169) (r169.querySelector('button') || r169).click();

        const x1 = toggles.find(t => t.innerText && t.innerText.trim() === 'x1');
        if (x1) (x1.querySelector('button') || x1).click();
      });

      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }
  }

  // 4. Enter prompt
  console.log('4. Entering assembled directorial prompt...');
  const promptText = 'Continuous cinematic 15-second sequence of the explorer navigating the shallow turquoise tide pools of the sunken ancient stone observatorium at twilight. Smooth camera slider motion gliding forward past submerged bronze astrolabe gears. He holds his warm brass lantern high to inspect carved astronomical pillars. Submerged bronze cogwheels slowly rotate with rising bubbles. He looks upward in quiet reverence as starlight pierces the open rotunda dome to reveal the floating celestial crystal relic. Photorealistic 35mm anamorphic, natural water ripples, 24fps motion.';

  const pm = await page.$('div.ProseMirror[contenteditable="true"]');
  if (pm) {
    await pm.click();
    await page.waitForTimeout(200);
    // Don't Meta+A to preserve ingredient chips! Just type or paste after chips
    await page.keyboard.press('End');
    await page.keyboard.press('Space');
    await page.keyboard.insertText(promptText);
    await page.waitForTimeout(800);
  }

  // 5. Submit generation
  const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
  if (startBtn && !(await startBtn.isDisabled())) {
    console.log('5. Clicking Start generation with Character & Scene ingredients attached!');
    await startBtn.click();

    // Monitor progress
    const startMs = Date.now();
    while (Date.now() - startMs < 200000) {
      await page.waitForTimeout(5000);
      const elapsed = Math.round((Date.now() - startMs) / 1000);

      const status = await page.evaluate(() => {
        const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"]');
        const text = document.body.innerText || '';
        const match = text.match(/(\d+)%/);
        const warning = text.includes('warning') || text.includes('violate');
        return { busy: !!busy, percent: match ? match[0] : null, warning };
      });

      console.log(`[${elapsed}s] Assembled video rendering: ${status.percent || (status.busy ? 'busy' : 'idle')}...`);

      if (elapsed > 20 && !status.busy && !status.warning) {
        console.log('Assembled video generation completed successfully!');
        await page.waitForTimeout(4000);
        break;
      }
      if (status.warning) {
        console.log('Policy warning encountered!');
        break;
      }
    }
  } else {
    console.log('Start generation button was disabled or not found!');
  }

  // Screenshot canvas
  const shotPath = path.join(ARTIFACT_DIR, 'GoogleFlow_Assembled_Video_Final.png');
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot to:', shotPath);

  await browser.close();
}

run().catch(console.error);
