import { chromium } from 'playwright-core';

async function inspectInputs() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  
  const details = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*'));
    const candidates = all.filter(el => {
      const tag = el.tagName.toLowerCase();
      const role = el.getAttribute('role');
      const isCE = el.isContentEditable;
      const placeholder = el.getAttribute('placeholder');
      return tag === 'textarea' || tag === 'input' || isCE || role === 'textbox' || placeholder;
    });

    return candidates.map(el => ({
      tag: el.tagName,
      role: el.getAttribute('role'),
      isCE: el.isContentEditable,
      placeholder: el.getAttribute('placeholder'),
      className: el.className,
      rect: el.getBoundingClientRect(),
      visible: el.offsetParent !== null || el.getBoundingClientRect().height > 0
    }));
  });

  console.log('Candidates:', JSON.stringify(details, null, 2));
  await browser.close();
}

inspectInputs().catch(console.error);
