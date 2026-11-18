import { chromium } from 'playwright-core';

async function checkScreenNow() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.screenshot({ path: '/Users/admin/Downloads/flow_current_state.png' });
  console.log('Saved screenshot to /Users/admin/Downloads/flow_current_state.png');

  const info = await page.evaluate(() => {
    const text = document.body.innerText;
    const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"], .rendering-card');
    const startBtn = document.querySelector('button[aria-label="Start generation"], button:has-text("arrow_forward")');
    return {
      textExcerpt: text.slice(0, 300),
      isBusy: !!busy,
      startBtnDisabled: startBtn ? startBtn.getAttribute('disabled') : 'no_btn'
    };
  });

  console.log('DOM info:', JSON.stringify(info, null, 2));
  await browser.close();
}

checkScreenNow().catch(console.error);
