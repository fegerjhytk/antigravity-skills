import { chromium } from 'playwright-core';

async function inspectCharactersAndScenes() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // Find Characters button in sidebar
  const charBtn = await page.$('button:has-text("Characters"), [role="button"]:has-text("Characters")');
  console.log('Characters button found:', !!charBtn);
  if (charBtn) {
    await charBtn.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: '/Users/admin/Downloads/characters_panel_view.png' });
    console.log('Saved screenshot of Characters panel to /Users/admin/Downloads/characters_panel_view.png');
  }

  // Inspect DOM in Characters panel
  const charDom = await page.evaluate(() => {
    const text = document.body.innerText;
    const buttons = Array.from(document.querySelectorAll('button')).map(b => b.innerText.trim()).filter(Boolean);
    return {
      textExcerpt: text.slice(0, 400),
      buttons: buttons.slice(0, 20)
    };
  });
  console.log('Characters panel DOM:', JSON.stringify(charDom, null, 2));

  await browser.close();
}

inspectCharactersAndScenes().catch(console.error);
