import { chromium } from 'playwright-core';

async function setModeToImage() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // 1. Check current trigger pill text
  let trigger = await page.$('button[aria-label="Settings trigger"]');
  console.log('Current trigger text:', trigger ? await trigger.innerText() : 'none');

  // 2. Click trigger to open popover
  await trigger.click();
  await page.waitForTimeout(500);

  // 3. Click Image toggle button
  const clicked = await page.evaluate(() => {
    const toggles = Array.from(document.querySelectorAll('mat-button-toggle'));
    const imgToggle = toggles.find(t => t.innerText && t.innerText.includes('Image'));
    if (!imgToggle) return { error: 'No Image toggle found' };
    const btn = imgToggle.querySelector('button') || imgToggle;
    btn.click();
    return { success: true };
  });
  console.log('Clicked Image toggle:', clicked);
  await page.waitForTimeout(400);

  // 4. Click 16:9 toggle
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
  console.log('Clicked 16:9 toggle:', ratioRes);
  await page.waitForTimeout(300);

  // 5. Click x4 toggle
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
  console.log('Clicked x4 toggle:', x4Res);
  await page.waitForTimeout(300);

  // 6. Close popover with Escape
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  // Verify new trigger text
  trigger = await page.$('button[aria-label="Settings trigger"]');
  const newText = trigger ? await trigger.innerText() : 'none';
  console.log('NEW TRIGGER PILL TEXT:', newText);

  await browser.close();
}

setModeToImage().catch(console.error);
