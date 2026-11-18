import { chromium } from 'playwright-core';

async function switchAndVerify() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));

  // 1. Click Image toggle button
  const clicked = await page.evaluate(() => {
    const toggles = Array.from(document.querySelectorAll('mat-button-toggle'));
    const imgToggle = toggles.find(t => t.innerText && t.innerText.includes('Image'));
    if (!imgToggle) return { error: 'No Image toggle found' };
    
    const btn = imgToggle.querySelector('button');
    if (btn) {
      btn.click();
      return { success: true };
    }
    imgToggle.click();
    return { success: true, fallback: true };
  });

  console.log('Click Image toggle:', clicked);
  await page.waitForTimeout(500);

  // 2. Click 16:9 toggle
  const ratioRes = await page.evaluate(() => {
    const toggles = Array.from(document.querySelectorAll('mat-button-toggle'));
    const ratioToggle = toggles.find(t => t.innerText && t.innerText.includes('16:9'));
    if (ratioToggle) {
      const btn = ratioToggle.querySelector('button') || ratioToggle;
      btn.click();
      return { success: true };
    }
    return { error: 'No 16:9 toggle' };
  });
  console.log('Click 16:9 toggle:', ratioRes);
  await page.waitForTimeout(300);

  // 3. Click x4 toggle
  const x4Res = await page.evaluate(() => {
    const toggles = Array.from(document.querySelectorAll('mat-button-toggle'));
    const x4Toggle = toggles.find(t => t.innerText && t.innerText.trim() === 'x4');
    if (x4Toggle) {
      const btn = x4Toggle.querySelector('button') || x4Toggle;
      btn.click();
      return { success: true };
    }
    return { error: 'No x4 toggle' };
  });
  console.log('Click x4 toggle:', x4Res);
  await page.waitForTimeout(300);

  // Take screenshot of popover state
  await page.screenshot({ path: '/Users/admin/Downloads/popover_configured.png' });
  console.log('Saved popover screenshot to /Users/admin/Downloads/popover_configured.png');

  await browser.close();
}

switchAndVerify().catch(console.error);
