import { chromium } from 'playwright-core';

async function inspectPopoverElements() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));

  const items = await page.evaluate(() => {
    // Look for all elements in cdk-overlay or popover
    const overlay = document.querySelector('.cdk-overlay-pane, [role="dialog"], [role="menu"]');
    if (!overlay) return { error: 'No overlay found' };

    const buttons = Array.from(overlay.querySelectorAll('*')).filter(el => {
      return el.innerText && el.innerText.trim().length > 0 && el.children.length <= 2;
    }).map(el => ({
      tag: el.tagName,
      text: el.innerText.trim(),
      className: el.className
    }));

    return { overlayHtml: overlay.innerHTML.slice(0, 500), buttons };
  });

  console.log('Overlay inspection:', JSON.stringify(items, null, 2));
  await browser.close();
}

inspectPopoverElements().catch(console.error);
