import { chromium } from 'playwright-core';

async function openVideoAndDownload() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));

  // Press Escape to dismiss settings popover
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  // Click on the video tile (it has a play icon or video tag)
  const videoTile = await page.$('video, [aria-label*="video" i], [data-asset-type="video"], .tile-video');
  console.log('Video tile found:', !!videoTile);

  if (videoTile) {
    await videoTile.click();
    console.log('Clicked video tile!');
    await page.waitForTimeout(1000);

    // Look for download button in the player
    const dlBtn = await page.$('button[aria-label*="Download" i], button:has-text("download")');
    console.log('Download button found in player:', !!dlBtn);
    if (dlBtn) {
      await dlBtn.click();
      console.log('Clicked download button!');
      await page.waitForTimeout(3000);
    }
  }

  // Check Downloads directory for any new mp4 files
  await browser.close();
}

openVideoAndDownload().catch(console.error);
