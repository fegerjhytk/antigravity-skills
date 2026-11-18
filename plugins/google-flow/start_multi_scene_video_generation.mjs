import { chromium } from 'playwright-core';
import path from 'node:path';

const ARTIFACT_DIR = '/Users/admin/.gemini/antigravity/brain/60421c62-5098-418f-8bd9-00583ce03e95/storyboard_assets';

async function generate() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
  if (!startBtn) throw new Error('Start generation button not found');
  const disabled = await startBtn.isDisabled();
  console.log('Start generation button disabled:', disabled);

  if (!disabled) {
    console.log('Clicking Start generation button now...');
    await startBtn.click();

    console.log('Monitoring generation progress...');
    const startMs = Date.now();
    while (Date.now() - startMs < 240000) {
      await page.waitForTimeout(5000);
      const elapsed = Math.round((Date.now() - startMs) / 1000);

      const status = await page.evaluate(() => {
        const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"]');
        const text = document.body.innerText || '';
        const match = text.match(/(\d+)%/);
        const warning = text.includes('warning') || text.includes('violate');
        return { busy: !!busy, percent: match ? match[0] : null, warning };
      });

      console.log(`[${elapsed}s] Multi-scene Video rendering: ${status.percent || (status.busy ? 'busy' : 'idle')}...`);

      if (elapsed > 20 && !status.busy && !status.warning) {
        console.log('Multi-scene video generation completed successfully!');
        await page.waitForTimeout(5000);
        break;
      }
      if (status.warning) {
        console.log('Warning encountered!');
        break;
      }
    }
  } else {
    console.log('Button was disabled!');
  }

  const shotPath = path.join(ARTIFACT_DIR, 'GoogleFlow_MultiScene_Video_Final.png');
  await page.screenshot({ path: shotPath });
  console.log('Saved final screen screenshot to:', shotPath);

  await browser.close();
}

generate().catch(console.error);
