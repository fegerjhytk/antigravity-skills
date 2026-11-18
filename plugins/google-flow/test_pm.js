import { chromium } from 'playwright-core';

async function testProseMirror() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  
  const pm = await page.$('div.ProseMirror[contenteditable="true"]');
  console.log('Found ProseMirror:', !!pm);
  
  if (pm) {
    await pm.click();
    await page.waitForTimeout(200);
    // Clear any existing text
    await page.keyboard.press('Meta+A');
    await page.keyboard.press('Backspace');
    await page.keyboard.insertText("Test prompt from Antigravity");
    await page.waitForTimeout(500);

    const text = await page.evaluate(() => {
      const el = document.querySelector('div.ProseMirror');
      return el ? el.innerText : '';
    });
    console.log('ProseMirror text content:', text);

    // Check Start generation button state
    const btn = await page.$('button[aria-label="Start generation"]');
    if (btn) {
      const isDisabled = await btn.getAttribute('disabled');
      console.log('Start button disabled:', isDisabled);
    }
  }

  await browser.close();
}

testProseMirror().catch(console.error);
