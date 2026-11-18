import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

const VIDEO_PROMPT = `Cinematic 35mm anamorphic shot of Kaelen Vance, a rogue explorer in a weathered canvas coat and glowing brass forearm gauge, standing beside a colossal revolving astrolabe inside a half-submerged ancient stone observatorium at twilight. Continuous smooth camera slider push-in moving forward toward Kaelen. Warm amber candlelight reflects off ancient carved pillars, glowing turquoise sea water gently lapping on wet stone steps with misty atmospheric fog. Giant bronze celestial gears turn slowly with natural inertia. Photorealistic, shallow depth of field, 24fps motion, detailed textures.`;

async function setModeToVideo(page) {
  console.log('Ensuring Google Flow is configured for Video mode...');
  const trigger = await page.$('button[aria-label="Settings trigger"]');
  if (trigger) {
    const text = await trigger.innerText();
    if (!text.toLowerCase().includes('video')) {
      console.log('Opening settings to switch to Video...');
      await trigger.click();
      await page.waitForTimeout(400);

      await page.evaluate(() => {
        const toggles = Array.from(document.querySelectorAll('mat-button-toggle'));
        // Click Video mode
        const vid = toggles.find(t => t.innerText && t.innerText.includes('Video'));
        if (vid) (vid.querySelector('button') || vid).click();

        // Click Ingredients sub-tab
        const ing = toggles.find(t => t.innerText && t.innerText.includes('Ingredients'));
        if (ing) (ing.querySelector('button') || ing).click();

        // Click 16:9
        const r = toggles.find(t => t.innerText && t.innerText.includes('16:9'));
        if (r) (r.querySelector('button') || r).click();

        // Click x1
        const x1 = toggles.find(t => t.innerText && t.innerText.trim() === 'x1');
        if (x1) (x1.querySelector('button') || x1).click();
      });

      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
    }
  }
}

async function generateAndDownloadVideo() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();
  await page.keyboard.press('Escape');

  // Set CDP download behavior to ~/Downloads
  const client = await page.context().newCDPSession(page);
  await client.send('Page.setDownloadBehavior', {
    behavior: 'allow',
    downloadPath: DOWNLOAD_DIR
  });

  await setModeToVideo(page);

  // Snapshot existing videos
  const existingVideos = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('video')).map(v => v.src || v.currentSrc);
  });
  console.log(`Initial video count on canvas: ${existingVideos.length}`);

  // Enter video prompt into ProseMirror
  const pm = await page.$('div.ProseMirror[contenteditable="true"]');
  if (!pm) throw new Error('ProseMirror not found');
  await pm.click();
  await page.waitForTimeout(200);
  await page.keyboard.press('Meta+A');
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(200);
  await page.keyboard.insertText(VIDEO_PROMPT);
  await page.waitForTimeout(500);

  // Click Start generation
  const startBtn = await page.$('button[aria-label="Start generation"]');
  if (!startBtn) throw new Error('Start generation button not found');
  await startBtn.click();
  console.log('Video generation submitted! Waiting for Omni 1.2 Flash to generate 15s 16:9 video...');

  // Poll for generation completion (up to 180s)
  const startTime = Date.now();
  let completed = false;

  while (Date.now() - startTime < 180000) {
    await page.waitForTimeout(4000);
    const elapsed = Math.round((Date.now() - startTime) / 1000);

    const status = await page.evaluate(() => {
      const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"], .rendering-card');
      const text = document.body.innerText || '';
      const pct = text.match(/(\d+)%/);
      const vids = Array.from(document.querySelectorAll('video')).map(v => v.currentSrc || v.src);

      return {
        isBusy: !!busy,
        percent: pct ? pct[0] : null,
        videos: vids
      };
    });

    console.log(`[${elapsed}s] Progress: ${status.percent || 'rendering'} (Busy: ${status.isBusy}, Videos: ${status.videos.length})`);

    const freshVideos = status.videos.filter(src => !existingVideos.includes(src));
    if (freshVideos.length > 0 && !status.isBusy) {
      console.log('Fresh video detected and rendering completed!');
      await page.waitForTimeout(4000);
      completed = true;
      break;
    }

    if (elapsed > 40 && !status.isBusy && status.videos.length > existingVideos.length) {
      console.log('Generation completed!');
      await page.waitForTimeout(4000);
      completed = true;
      break;
    }
  }

  // Click on the newly generated video tile to open the detail view
  console.log('Opening video tile to trigger official 360p download...');
  const videoTiles = await page.$$('video, [data-asset-type="video"], .tile-video');
  if (videoTiles.length > 0) {
    // Click the first/most recent video tile
    await videoTiles[0].click();
    await page.waitForTimeout(1500);

    // Click download icon button
    const dlBtn = await page.$('button[aria-label*="Download media" i], button[aria-label="Download"], button:has-text("download")');
    if (dlBtn) {
      await dlBtn.click();
      await page.waitForTimeout(1000);

      // Click 360p Original size
      const btn360 = await page.$('button:has-text("360p")');
      if (btn360) {
        console.log('Clicking 360p Original size download option...');
        await btn360.click();
        await page.waitForTimeout(6000); // Wait for browser download to finalize
      }
    }
  }

  // Check downloaded file in Downloads
  const files = fs.readdirSync(DOWNLOAD_DIR);
  const mp4Files = files
    .filter(f => f.endsWith('.mp4'))
    .map(f => ({ name: f, time: fs.statSync(path.join(DOWNLOAD_DIR, f)).mtimeMs }))
    .sort((a, b) => b.time - a.time);

  let latestVideoPath = null;
  if (mp4Files.length > 0) {
    latestVideoPath = path.join(DOWNLOAD_DIR, mp4Files[0].name);
    console.log(`LATEST DOWNLOADED VIDEO: ${latestVideoPath}`);
  }

  // Save screenshot of the canvas
  const canvasPath = path.join(DOWNLOAD_DIR, `GoogleFlow_Final_Video_Canvas_${Date.now()}.png`);
  await page.screenshot({ path: canvasPath });
  console.log(`Saved canvas snapshot: ${canvasPath}`);

  console.log('VIDEO_GENERATION_SUCCESS:', JSON.stringify({
    success: true,
    videoPath: latestVideoPath,
    canvasScreenshot: canvasPath
  }, null, 2));

  await browser.close();
}

generateAndDownloadVideo().catch(err => {
  console.error('Video generation error:', err);
  process.exit(1);
});
