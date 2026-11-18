import { chromium } from 'playwright-core';
import path from 'node:path';

const ARTIFACT_DIR = '/Users/admin/.gemini/antigravity/brain/60421c62-5098-418f-8bd9-00583ce03e95/storyboard_assets';

const MULTI_SHOT_PROMPT = `Cinematic 15-second multi-beat sequence of explorer Kaelen Vance inside the sunken ancient stone observatorium at twilight. Continuous smooth camera motion beginning with a low-angle tracking glide across turquoise tide pools past submerged brass astrolabe spheres, moving forward to reveal Kaelen wading knee-deep in his charcoal canvas duster coat holding a glowing amber lantern. Submerged colossal bronze cogwheels shudder and rotate underwater with rising bubbles as Kaelen looks upward in quiet awe, ancient gears reflecting in his eyes, before a brilliant shaft of twilight starlight pierces the rotunda dome to illuminate a floating celestial crystal relic hovering above the water. Photorealistic 35mm anamorphic, natural water ripples, 24fps motion.`;

async function run() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();
  await page.keyboard.press('Escape');

  // 1. Switch to Video mode
  console.log('1. Checking generation settings...');
  const trigger = await page.$('button[aria-label="Settings trigger"]');
  if (trigger) {
    const text = await trigger.innerText();
    console.log('Current trigger text:', text);
    if (!text.toLowerCase().includes('video') && !text.includes('Omni')) {
      console.log('Opening settings popover...');
      await trigger.click();
      await page.waitForTimeout(500);

      await page.evaluate(() => {
        const toggles = Array.from(document.querySelectorAll('mat-button-toggle, [role="tab"], button'));
        const vid = toggles.find(t => t.innerText && t.innerText.trim().includes('Video'));
        if (vid) (vid.querySelector('button') || vid).click();
      });
      await page.waitForTimeout(400);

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

  // 2. Type prompt into ProseMirror
  console.log('2. Entering multi-shot video prompt...');
  const pm = await page.$('div.ProseMirror[contenteditable="true"]');
  if (!pm) throw new Error('ProseMirror not found');
  await pm.click();
  await page.waitForTimeout(200);
  await page.keyboard.press('Meta+A');
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(200);
  await page.keyboard.insertText(MULTI_SHOT_PROMPT);
  await page.waitForTimeout(800);

  // 3. Click Start generation
  const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
  if (!startBtn) throw new Error('Start generation button not found');
  const disabled = await startBtn.isDisabled();
  console.log('Start generation button disabled:', disabled);

  if (!disabled) {
    await startBtn.click();
    console.log('Video generation triggered successfully! Omni 1.2 Flash rendering 16:9 15s video...');

    // Monitor progress
    const startMs = Date.now();
    while (Date.now() - startMs < 180000) {
      await page.waitForTimeout(5000);
      const elapsed = Math.round((Date.now() - startMs) / 1000);

      const status = await page.evaluate(() => {
        const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"]');
        const text = document.body.innerText || '';
        const match = text.match(/(\d+)%/);
        const videos = Array.from(document.querySelectorAll('video')).map(v => v.src || v.currentSrc);
        return { busy: !!busy, percent: match ? match[0] : null, videoCount: videos.length };
      });

      console.log(`[${elapsed}s] Video rendering: ${status.percent || (status.busy ? 'busy' : 'idle')}, videos: ${status.videoCount}`);

      if (elapsed > 20 && !status.busy) {
        console.log('Video generation finished!');
        await page.waitForTimeout(5000);
        break;
      }
    }
  }

  // Screenshot in artifact directory (NOT downloading to personal user folder per rule)
  const shotPath = path.join(ARTIFACT_DIR, 'GoogleFlow_Video_Render_Output.png');
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot of Flow video player to:', shotPath);

  await browser.close();
}

run().catch(console.error);
