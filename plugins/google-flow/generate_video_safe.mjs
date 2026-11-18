import { chromium } from 'playwright-core';
import path from 'node:path';

const ARTIFACT_DIR = '/Users/admin/.gemini/antigravity/brain/60421c62-5098-418f-8bd9-00583ce03e95/storyboard_assets';

const SAFE_PROMPT = `Cinematic 15-second continuous sequence of a rugged middle-aged male explorer in a weathered charcoal canvas duster coat with brass buckles, navigating a sunken ancient stone observatorium at twilight. Continuous smooth camera slider motion gliding forward across shallow turquoise tide pools past submerged bronze celestial gears and astrolabe spheres. The explorer wades knee-deep holding an amber brass lantern high, illuminating ancient carved pillars. Submerged bronze cogwheels slowly rotate underwater with rising bubbles. He looks upward in quiet awe before a shaft of starlight breaks through the open rotunda dome to reveal a floating celestial crystal relic. Photorealistic 35mm anamorphic, natural water ripples, 24fps motion.`;

async function run() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();
  await page.keyboard.press('Escape');

  // Remove the failed card if delete button exists
  const delBtn = await page.$('button:has-text("delete_forever"), [aria-label*="delete" i]');
  if (delBtn) {
    console.log('Clearing failed generation card...');
    await delBtn.click();
    await page.waitForTimeout(500);
  }

  // 1. Open Settings popover and set Video mode
  console.log('1. Setting generation mode to Video (Omni 1.2 Flash, 16:9, x1)...');
  const trigger = await page.$('button[aria-label="Settings trigger"]');
  if (trigger) {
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

  // 2. Type safe prompt
  console.log('2. Inserting refined video prompt into ProseMirror...');
  const pm = await page.$('div.ProseMirror[contenteditable="true"]');
  if (!pm) throw new Error('ProseMirror not found');
  await pm.click();
  await page.waitForTimeout(200);
  await page.keyboard.press('Meta+A');
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(200);
  await page.keyboard.insertText(SAFE_PROMPT);
  await page.waitForTimeout(800);

  // 3. Click Start generation
  const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
  if (!startBtn) throw new Error('Start generation button not found');
  const disabled = await startBtn.isDisabled();
  console.log('Start generation button disabled:', disabled);

  if (!disabled) {
    await startBtn.click();
    console.log('Submitted! Monitoring Omni 1.2 Flash generation...');

    const startMs = Date.now();
    while (Date.now() - startMs < 180000) {
      await page.waitForTimeout(5000);
      const elapsed = Math.round((Date.now() - startMs) / 1000);

      const status = await page.evaluate(() => {
        const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"]');
        const text = document.body.innerText || '';
        const match = text.match(/(\d+)%/);
        const warning = text.includes('warning') || text.includes('violate');
        const playButtons = Array.from(document.querySelectorAll('button:has-text("play_circle"), button:has-text("play_arrow")')).length;
        return { busy: !!busy, percent: match ? match[0] : null, warning, playButtons };
      });

      console.log(`[${elapsed}s] Video rendering: ${status.percent || (status.busy ? 'busy' : 'idle')} (warning: ${status.warning}, play: ${status.playButtons})`);

      if (elapsed > 20 && !status.busy && !status.warning) {
        console.log('Video generation successfully completed!');
        await page.waitForTimeout(4000);
        break;
      }
      if (status.warning) {
        console.log('Warning detected during generation!');
        break;
      }
    }
  }

  const shotPath = path.join(ARTIFACT_DIR, 'GoogleFlow_Video_Active_Player.png');
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot of Flow active player to:', shotPath);

  await browser.close();
}

run().catch(console.error);
