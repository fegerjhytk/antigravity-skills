import { chromium } from 'playwright-core';

async function testFocus() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  
  // Press Escape to close any open dropdowns or overlays
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  const res = await page.evaluate((prompt) => {
    // Find prompt textarea
    const textareas = Array.from(document.querySelectorAll('textarea'));
    const visible = textareas.find(t => t.offsetParent !== null);
    if (!visible) return { error: 'No visible textarea' };

    visible.focus();
    visible.value = prompt;
    visible.dispatchEvent(new Event('input', { bubbles: true }));
    visible.dispatchEvent(new Event('change', { bubbles: true }));

    // Find submit button
    const submitBtn = document.querySelector('button[aria-label="Start generation"]');
    return {
      success: true,
      hasSubmitBtn: !!submitBtn,
      textareaValue: visible.value
    };
  }, "Cinematic Tokyo entertainment street at night during blue hour, vibrant red and orange neon signs reflected in rain-slicked pavement, atmospheric fog, soft bokeh, shot on 35mm lens at f/2.8, photorealistic, highly detailed");

  console.log('Result:', res);
  await browser.close();
}

testFocus().catch(console.error);
