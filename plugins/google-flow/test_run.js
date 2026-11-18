import { chromium } from 'playwright-core';

async function main() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const contexts = browser.contexts();
  console.log('Contexts count:', contexts.length);
  const context = contexts[0];
  const pages = context.pages();
  console.log('Pages count:', pages.length);
  for (const p of pages) {
    console.log('Page URL:', p.url(), 'Title:', await p.title());
  }

  const flowPage = pages.find(p => p.url().includes('flow.google.com/project'));
  if (!flowPage) {
    console.error('No flow project page found');
    await browser.close();
    return;
  }

  console.log('Found Flow Project Page!');
  await flowPage.bringToFront();

  // Inspect buttons, inputs, tabs
  const buttons = await flowPage.$$eval('button', btns => btns.map(b => ({
    text: b.innerText.trim(),
    aria: b.getAttribute('aria-label') || '',
    visible: b.offsetParent !== null
  })).filter(b => b.visible && (b.text || b.aria)).slice(0, 30));

  console.log('Visible buttons:', JSON.stringify(buttons, null, 2));

  // Inspect textareas or inputs
  const inputs = await flowPage.$$eval('textarea, input, [contenteditable="true"]', inps => inps.map(i => ({
    tag: i.tagName,
    placeholder: i.getAttribute('placeholder') || '',
    visible: i.offsetParent !== null
  })));
  console.log('Inputs:', JSON.stringify(inputs, null, 2));

  // Don't close browser so user keeps window
  await browser.close();
}

main().catch(console.error);
