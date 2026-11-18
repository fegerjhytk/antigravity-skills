import { chromium } from 'playwright-core';

async function captureScreen() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.screenshot({ path: '/Users/admin/Downloads/flow_screen.png' });
  console.log('Saved screenshot to /Users/admin/Downloads/flow_screen.png');
  await browser.close();
}

captureScreen().catch(console.error);
