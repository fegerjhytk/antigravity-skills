import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

async function testDownload() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  
  // Set up download listener on context or page
  const downloadPromise = page.waitForEvent('download', { timeout: 10000 }).catch(err => {
    console.log('No direct download event caught:', err.message);
    return null;
  });

  const btn = await page.$('button[aria-label="Download media"], button[aria-label="Download"]');
  console.log('Found button:', !!btn);
  if (btn) {
    await btn.click();
    console.log('Clicked download button!');
    await page.waitForTimeout(1000);

    // Check if a menu popped up
    const menuItems = await page.$$eval('[role="menuitem"], [role="option"], mat-menu-item, .mat-mdc-menu-item', items => items.map(i => i.innerText.trim()));
    console.log('Menu items if any:', menuItems);

    const download = await downloadPromise;
    if (download) {
      const target = path.join('/Users/admin/Downloads', download.suggestedFilename());
      await download.saveAs(target);
      console.log('DOWNLOAD SUCCESSFUL! Saved to:', target);
    } else {
      console.log('Checking recent files in ~/Downloads...');
    }
  }

  await browser.close();
}

testDownload().catch(console.error);
