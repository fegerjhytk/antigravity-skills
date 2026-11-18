import { chromium } from 'playwright-core';

async function inspectScenesPanel() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));

  // Click arrow_back to go back to project view
  const backBtn = await page.$('button[aria-label*="back" i], button:has-text("arrow_back")');
  if (backBtn) {
    await backBtn.click();
    await page.waitForTimeout(500);
  }

  // Click Scenes
  const scenesBtn = await page.$('button:has-text("Scenes"), [role="button"]:has-text("Scenes")');
  console.log('Scenes button found:', !!scenesBtn);
  if (scenesBtn) {
    await scenesBtn.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: '/Users/admin/Downloads/scenes_panel_view.png' });
    console.log('Saved screenshot of Scenes panel to /Users/admin/Downloads/scenes_panel_view.png');
  }

  const scenesDom = await page.evaluate(() => {
    return {
      textExcerpt: document.body.innerText.slice(0, 400),
      buttons: Array.from(document.querySelectorAll('button')).map(b => b.innerText.trim()).filter(Boolean).slice(0, 20)
    };
  });
  console.log('Scenes panel DOM:', JSON.stringify(scenesDom, null, 2));

  await browser.close();
}

inspectScenesPanel().catch(console.error);
