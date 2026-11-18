import { chromium } from 'playwright-core';

async function listCurrentButtons() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  console.log('Current URL:', page.url());

  const buttons = await page.$$eval('button', btns => btns.map(b => ({
    text: b.innerText.trim(),
    aria: b.getAttribute('aria-label') || '',
    visible: b.offsetParent !== null
  })).filter(b => b.visible));

  console.log('Buttons:', JSON.stringify(buttons, null, 2));
  await browser.close();
}

listCurrentButtons().catch(console.error);
