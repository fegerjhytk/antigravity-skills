import { chromium } from 'playwright-core';

async function checkScenes() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // Look for Scenes button in left navigation
  const scenesBtn = await page.$('button:has-text("Scenes")');
  console.log('Scenes button found:', !!scenesBtn);
  if (scenesBtn) {
    await scenesBtn.click();
    await page.waitForTimeout(1500);
  }

  const info = await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button')).map(b => ({
      text: b.innerText?.trim(),
      aria: b.getAttribute('aria-label')
    })).filter(b => b.text || b.aria);
    const scenes = Array.from(document.querySelectorAll('[data-scene-id], .scene-card, [role="gridcell"]')).map(el => el.innerText?.slice(0, 50));
    return { buttons: buttons.slice(0, 25), scenes };
  });

  console.log('Scenes panel info:', JSON.stringify(info, null, 2));
  await page.screenshot({ path: '/Users/admin/Downloads/GoogleFlow_Scenes_Panel_View.png' });
  console.log('Saved screenshot to /Users/admin/Downloads/GoogleFlow_Scenes_Panel_View.png');
  await browser.close();
}

checkScenes().catch(console.error);
