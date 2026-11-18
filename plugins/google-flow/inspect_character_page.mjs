import { chromium } from 'playwright-core';

async function check() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  const details = await page.evaluate(() => {
    const textareas = Array.from(document.querySelectorAll('textarea')).map(t => ({
      name: t.name,
      id: t.id,
      placeholder: t.placeholder,
      value: t.value,
      rect: t.getBoundingClientRect()
    }));
    const prosemirrors = Array.from(document.querySelectorAll('.ProseMirror, [contenteditable="true"]')).map(p => ({
      class: p.className,
      text: p.innerText,
      placeholder: p.getAttribute('data-placeholder') || p.getAttribute('placeholder'),
      rect: p.getBoundingClientRect()
    }));
    const buttons = Array.from(document.querySelectorAll('button')).map(b => ({
      text: b.innerText?.trim(),
      aria: b.getAttribute('aria-label'),
      disabled: b.disabled,
      rect: b.getBoundingClientRect()
    })).filter(b => (b.text && b.text.length < 40) || b.aria);

    return { textareas, prosemirrors, buttons };
  });

  console.log('DETAILS:', JSON.stringify(details, null, 2));
  await page.screenshot({ path: '/Users/admin/Downloads/GoogleFlow_Current_Screen.png' });
  console.log('Screenshot saved to /Users/admin/Downloads/GoogleFlow_Current_Screen.png');
  await browser.close();
}

check().catch(console.error);
