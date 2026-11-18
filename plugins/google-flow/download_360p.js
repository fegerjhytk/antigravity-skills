import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

async function download360p() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));

  // Ensure download behavior is set to allow downloads to ~/Downloads via CDP
  const client = await page.context().newCDPSession(page);
  await client.send('Page.setDownloadBehavior', {
    behavior: 'allow',
    downloadPath: '/Users/admin/Downloads'
  });

  const btn360 = await page.$('button:has-text("360p")');
  console.log('Found 360p button:', !!btn360);
  if (btn360) {
    const downloadPromise = page.waitForEvent('download', { timeout: 15000 }).catch(e => {
      console.log('Download event note:', e.message);
      return null;
    });

    await btn360.click();
    console.log('Clicked 360p Original size button!');

    const download = await downloadPromise;
    if (download) {
      const dest = path.join('/Users/admin/Downloads', download.suggestedFilename() || 'GoogleFlow_Tokyo_Cinematic_360p.mp4');
      await download.saveAs(dest);
      console.log('Download finished and saved to:', dest);
    } else {
      console.log('Waiting for CDP download to complete into ~/Downloads...');
      await page.waitForTimeout(6000);
    }
  }

  await browser.close();
}

download360p().catch(console.error);
