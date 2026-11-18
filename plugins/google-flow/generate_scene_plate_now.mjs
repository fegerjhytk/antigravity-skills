import { chromium } from 'playwright-core';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

async function run() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  console.log('1. Focusing ProseMirror prompt bar...');
  const pm = await page.$('.ProseMirror');
  if (!pm) {
    throw new Error('ProseMirror not found');
  }

  await pm.click();
  await page.waitForTimeout(300);
  await page.keyboard.press('Meta+A');
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(200);

  const scenePrompt = 'Wide cinematic 16:9 anamorphic establishing shot of a sunken ancient stone observatorium at twilight. Massive weathered carved stone pillars rise from clear turquoise tidal pools, partially submerged monumental brass astrolabe spheres and ancient celestial gear wheels slowly turning beneath the water, warm glowing amber lantern reflections, delicate mist rising, volumetric twilight god rays, highly detailed 8k photorealistic.';

  console.log('2. Inserting prompt into bar...');
  await page.keyboard.insertText(scenePrompt);
  await page.waitForTimeout(800);

  // Check button state
  const btn = await page.$('button:has-text("arrow_forward"), button[aria-label="Start generation"]');
  const disabled = await btn.isDisabled();
  console.log('Start generation button disabled:', disabled);

  if (!disabled) {
    console.log('3. Clicking Start generation...');
    await btn.click();

    console.log('4. Monitoring generation progress...');
    const startMs = Date.now();
    while (Date.now() - startMs < 90000) {
      await page.waitForTimeout(3000);
      const elapsed = Math.round((Date.now() - startMs) / 1000);

      const status = await page.evaluate(() => {
        const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"]');
        const text = document.body.innerText || '';
        const match = text.match(/(\d+)%/);
        const images = Array.from(document.querySelectorAll('img')).map(i => i.src).filter(s => s && !s.includes('data:image/svg'));
        return { busy: !!busy, percent: match ? match[0] : null, imgCount: images.length };
      });

      console.log(`[${elapsed}s] Scene plate rendering: ${status.percent || (status.busy ? 'busy' : 'idle')}, images: ${status.imgCount}`);

      if (elapsed > 10 && !status.busy) {
        console.log('Scene plate generation complete!');
        await page.waitForTimeout(4000);
        break;
      }
    }
  } else {
    console.log('Button is still disabled!');
  }

  const shotPath = path.join(DOWNLOAD_DIR, `GoogleFlow_Scene_Plate_Generated_${Date.now()}.png`);
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot of scene plate to:', shotPath);

  await browser.close();
}

run().catch(console.error);
