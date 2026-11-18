import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

async function downloadKaelenVideo() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // Set CDP download behavior
  const client = await page.context().newCDPSession(page);
  await client.send('Page.setDownloadBehavior', {
    behavior: 'allow',
    downloadPath: DOWNLOAD_DIR
  });

  // Find the video tile with 360p
  const videoTile = await page.$('.tile-video, [aria-label*="video" i], video, div:has-text("360p")');
  console.log('Found video tile:', !!videoTile);

  if (videoTile) {
    await videoTile.click();
    await page.waitForTimeout(1500);

    // Look for download button
    const dlBtn = await page.$('button[aria-label*="Download" i], button:has-text("download")');
    console.log('Found download button:', !!dlBtn);
    if (dlBtn) {
      await dlBtn.click();
      await page.waitForTimeout(1000);

      // Click 360p Original size
      const btn360 = await page.$('button:has-text("360p")');
      if (btn360) {
        console.log('Clicking 360p download...');
        await btn360.click();
        await page.waitForTimeout(6000);
      }
    }
  }

  // Check recent mp4 files
  const files = fs.readdirSync(DOWNLOAD_DIR);
  const mp4Files = files
    .filter(f => f.endsWith('.mp4'))
    .map(f => ({ name: f, time: fs.statSync(path.join(DOWNLOAD_DIR, f)).mtimeMs }))
    .sort((a, b) => b.time - a.time);

  console.log('MP4 files in Downloads:', mp4Files.slice(0, 5));

  await browser.close();
}

downloadKaelenVideo().catch(console.error);
