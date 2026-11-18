import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

async function checkFullBodyOption() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // 1. Click Characters in sidebar
  const charSidebar = await page.$('button:has-text("Characters")');
  if (charSidebar) {
    console.log('Navigating to Characters panel...');
    await charSidebar.click();
    await page.waitForTimeout(1000);
  }

  // 2. Click Kaelen Vance character card
  const kaelenCard = await page.$('button:has-text("Kaelen Vance"), div:has-text("Kaelen Vance"), [data-character-id]');
  if (kaelenCard) {
    console.log('Opening Kaelen Vance in character editor...');
    await kaelenCard.click();
    await page.waitForTimeout(1000);
  }

  // 3. Inspect the buttons inside the editor
  const buttons = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('button')).map(b => ({
      text: b.innerText.trim(),
      aria: b.getAttribute('aria-label') || '',
      visible: b.offsetParent !== null
    })).filter(b => b.visible && b.text);
  });
  console.log('Visible buttons in character editor:', JSON.stringify(buttons, null, 2));

  // 4. Look for "Create body" or "Body" toggle
  const bodyToggle = await page.$('button:has-text("Create body"), button:has-text("Body"), [role="button"]:has-text("Create body")');
  console.log('Found Create body toggle button:', !!bodyToggle);

  if (bodyToggle) {
    await bodyToggle.click();
    await page.waitForTimeout(1000);
    console.log('Clicked Create body toggle!');
  }

  // Take screenshot
  const shotPath = path.join(DOWNLOAD_DIR, `GoogleFlow_Kaelen_FullBody_Verified_${Date.now()}.png`);
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot of character full-body panel to:', shotPath);

  await browser.close();
}

checkFullBodyOption().catch(err => {
  console.error('Error checking full body option:', err);
  process.exit(1);
});
