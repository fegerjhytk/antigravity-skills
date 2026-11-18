import { chromium } from 'playwright-core';

async function checkPlayerMenu() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));

  await page.screenshot({ path: '/Users/admin/Downloads/player_view.png' });

  const menu = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('[role="menuitem"], .mat-mdc-menu-item, mat-menu-item, button')).filter(el => {
      const text = el.innerText?.toLowerCase() || '';
      return text.includes('download') || text.includes('mp4') || text.includes('video') || text.includes('720p') || text.includes('360p');
    }).map(el => ({
      tag: el.tagName,
      text: el.innerText.trim(),
      aria: el.getAttribute('aria-label') || '',
      visible: el.offsetParent !== null
    }));

    return items;
  });

  console.log('Player menu items:', JSON.stringify(menu, null, 2));
  await browser.close();
}

checkPlayerMenu().catch(console.error);
