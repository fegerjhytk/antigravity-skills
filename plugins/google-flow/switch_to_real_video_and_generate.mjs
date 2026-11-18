import { chromium } from 'playwright-core';

async function run() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // 1. Open settings popover if not open
  const trigger = await page.$('button[aria-label="Settings trigger"]');
  let pane = await page.$('.cdk-overlay-pane');
  if (!pane && trigger) {
    console.log('Opening settings popover...');
    await trigger.click();
    await page.waitForTimeout(600);
  }

  // 2. Click Video button specifically inside the popover
  console.log('Clicking Video toggle button...');
  const videoBtn = await page.$('.cdk-overlay-pane mat-button-toggle:has-text("Video") button, .cdk-overlay-pane button:has-text("Video")');
  if (videoBtn) {
    await videoBtn.click();
    console.log('Clicked Video button!');
    await page.waitForTimeout(600);
  }

  // Check state of popover after clicking Video
  const state = await page.evaluate(() => {
    const pane = document.querySelector('.cdk-overlay-pane');
    if (!pane) return 'No pane';
    const checked = Array.from(pane.querySelectorAll('.mat-button-toggle-checked')).map(el => el.innerText.trim());
    return { checked, paneText: pane.innerText.slice(0, 300) };
  });
  console.log('Settings after Video click:', state);

  // Click 16:9
  const r169 = await page.$('.cdk-overlay-pane mat-button-toggle:has-text("16:9") button');
  if (r169) {
    await r169.click();
    await page.waitForTimeout(300);
  }

  // Close popover
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  // Check bottom trigger text
  const newTriggerText = await page.evaluate(() => {
    const t = document.querySelector('button[aria-label="Settings trigger"]');
    return t ? t.innerText : 'None';
  });
  console.log('NEW TRIGGER TEXT ON BAR:', newTriggerText);

  // 3. Attach Character Ingredient if not present
  console.log('Checking prompt box ingredients...');
  const existingChips = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.ProseMirror [data-chip], .ProseMirror [contenteditable="false"]')).map(el => el.innerText.trim());
  });
  console.log('Existing chips in prompt:', existingChips);

  const ingBtn = await page.$('button[aria-label="Add ingredients to the prompt box"]');
  if (ingBtn && existingChips.length === 0) {
    console.log('Opening ingredients to add Kaelen Vance...');
    await ingBtn.click();
    await page.waitForTimeout(800);

    const addCharBtn = await page.$('.cdk-overlay-pane button:has-text("Add to prompt")');
    if (addCharBtn) {
      await addCharBtn.click();
      console.log('Added Kaelen Vance ingredient!');
      await page.waitForTimeout(600);
    }
    await page.keyboard.press('Escape');
  }

  // 4. Enter the prompt
  const pm = await page.$('div.ProseMirror[contenteditable="true"]');
  if (pm) {
    await pm.click();
    await page.waitForTimeout(200);
    await page.keyboard.press('End');
    await page.keyboard.press('Space');
    const promptText = 'Cinematic 15-second sequence of the explorer wading through the shallow turquoise tide pools of the sunken ancient stone observatorium at twilight. Smooth camera slider motion gliding forward past submerged bronze celestial gears and astrolabe spheres. Warm amber lantern glow reflects off wet carved columns as giant brass cogwheels slowly rotate underwater with rising bubbles. He looks upward in quiet reverence as starlight pierces the rotunda dome to reveal the floating celestial crystal relic. Photorealistic 35mm anamorphic, natural water ripples, 24fps motion.';
    await page.keyboard.insertText(promptText);
    await page.waitForTimeout(800);
  }

  // 5. Submit generation
  const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
  console.log('Start generation button found:', !!startBtn);
  if (startBtn && !(await startBtn.isDisabled())) {
    console.log('STARTING ACTUAL VIDEO GENERATION NOW!');
    await startBtn.click();

    // Monitor video render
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

      console.log(`[${elapsed}s] Real Video rendering: ${status.percent || (status.busy ? 'busy' : 'idle')}...`);

      if (elapsed > 20 && !status.busy && !status.warning) {
        console.log('Real video generation completed!');
        await page.waitForTimeout(4000);
        break;
      }
      if (status.warning) {
        console.log('Warning encountered!');
        break;
      }
    }
  }

  await page.screenshot({ path: '/Users/admin/Downloads/GoogleFlow_Real_Video_Generated.png' });
  console.log('Saved screenshot to /Users/admin/Downloads/GoogleFlow_Real_Video_Generated.png');

  await browser.close();
}

run().catch(console.error);
