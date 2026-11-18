import { chromium } from 'playwright-core';
import path from 'node:path';

const ARTIFACT_DIR = '/Users/admin/.gemini/antigravity/brain/60421c62-5098-418f-8bd9-00583ce03e95/storyboard_assets';

async function run() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // 1. Add Kaelen Vance character ingredient
  console.log('1. Adding Kaelen Vance character...');
  const addBtn = await page.$('button[aria-label="Add ingredients to the prompt box"]');
  if (addBtn) {
    await addBtn.click();
    await page.waitForTimeout(600);

    const charNav = await page.$('.cdk-overlay-pane mat-list-item:has-text("Characters")');
    if (charNav) {
      await charNav.click();
      await page.waitForTimeout(600);
      const addChar = await page.$('.cdk-overlay-pane button:has-text("Add to prompt")');
      if (addChar) {
        await addChar.click();
        console.log('Added Kaelen Vance chip!');
        await page.waitForTimeout(600);
      }
    }
  }

  // 2. Add Scene Plate image ingredient
  console.log('2. Adding Scene plate image...');
  if (addBtn) {
    await addBtn.click();
    await page.waitForTimeout(600);

    const imgNav = await page.$('.cdk-overlay-pane mat-list-item:has-text("Images")');
    if (imgNav) {
      await imgNav.click();
      await page.waitForTimeout(600);

      const addImg = await page.$('.cdk-overlay-pane button:has-text("Add to prompt"), .cdk-overlay-pane [role="gridcell"]');
      if (addImg) {
        await addImg.click();
        await page.waitForTimeout(400);
        const confirmAdd = await page.$('.cdk-overlay-pane button:has-text("Add to prompt")');
        if (confirmAdd) await confirmAdd.click();
        console.log('Added Scene plate chip!');
        await page.waitForTimeout(600);
      }
    }
  }

  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 3. Check trigger state & chips
  const state = await page.evaluate(() => {
    const trigger = document.querySelector('button[aria-label="Settings trigger"]')?.innerText;
    const chips = Array.from(document.querySelectorAll('[aria-label*="Ingredient" i]')).length;
    const startBtn = document.querySelector('button[aria-label="Start generation"]');
    return { trigger, chips, disabled: startBtn ? startBtn.disabled : null };
  });
  console.log('Staged state before launch:', state);

  // 4. Click Start generation
  const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
  if (startBtn && !(await startBtn.isDisabled())) {
    console.log('Clicking Start generation now!');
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

      console.log(`[${elapsed}s] Generation progress: ${status.percent || (status.busy ? 'busy' : 'idle')}...`);

      if (elapsed > 20 && !status.busy && !status.warning) {
        console.log('Generation completed successfully!');
        await page.waitForTimeout(4000);
        break;
      }
      if (status.warning) {
        console.log('Warning encountered!');
        break;
      }
    }
  }

  const shotPath = path.join(ARTIFACT_DIR, 'GoogleFlow_FastPaced_Generated_Result.png');
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot to:', shotPath);

  await browser.close();
}

run().catch(console.error);
