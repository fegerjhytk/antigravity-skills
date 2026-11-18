import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

async function assignMaleVoiceAndBody() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // 1. Check if voice dialog is open or if we need to open it
  let algenibBtn = await page.$('button:has-text("Algenib")');
  if (!algenibBtn) {
    const removeBtn = await page.$('button:has-text("Remove")');
    if (removeBtn) {
      console.log('Removing old voice...');
      await removeBtn.click();
      await page.waitForTimeout(400);
    }
    const selectVoiceBtn = await page.$('button:has-text("Select a voice")');
    if (selectVoiceBtn) {
      console.log('Opening voice dialog...');
      await selectVoiceBtn.click();
      await page.waitForTimeout(600);
    }
    algenibBtn = await page.$('button:has-text("Algenib")');
  }

  // 2. Click Algenib (Male, gravelly, low pitch)
  if (algenibBtn) {
    console.log('Selecting Algenib (Male, gravelly, low pitch)...');
    await algenibBtn.click();
    await page.waitForTimeout(400);

    // Click "Add to character"
    const addBtn = await page.$('button:has-text("Add to character")');
    if (addBtn) {
      console.log('Clicking Add to character...');
      await addBtn.click();
      await page.waitForTimeout(600);
    }
  }

  // 3. Make sure any leftover overlay is dismissed
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 4. Fill in body prompt
  console.log('Entering full body prompt for Kaelen Vance...');
  const promptBox = await page.$('div.ProseMirror[contenteditable="true"], textarea[placeholder*="Describe body" i], textarea');
  if (promptBox) {
    await promptBox.click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Meta+A');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(200);
    const bodyPrompt = 'Full-body standing portrait of Kaelen Vance, a middle-aged rugged explorer with silver-streaked dark hair, wearing a tailored charcoal heavy canvas coat with copper buckles, rugged dark trousers, and leather combat boots, neutral studio gray background, soft lighting, photorealistic.';
    await page.keyboard.insertText(bodyPrompt);
    await page.waitForTimeout(500);
  }

  // 5. Click Start generation
  const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
  if (startBtn) {
    console.log('Clicking Start generation for body...');
    await startBtn.click();
    console.log('Body generation in progress! Polling for completion...');

    const startMs = Date.now();
    while (Date.now() - startMs < 90000) {
      await page.waitForTimeout(3000);
      const elapsed = Math.round((Date.now() - startMs) / 1000);

      const status = await page.evaluate(() => {
        const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"]');
        const text = document.body.innerText || '';
        const pct = text.match(/(\d+)%/);
        return { isBusy: !!busy, percent: pct ? pct[0] : null };
      });

      console.log(`[${elapsed}s] Body status: ${status.percent || (status.isBusy ? 'busy' : 'rendering')}...`);

      if (elapsed > 18 && !status.isBusy) {
        console.log('Full body generation completed!');
        await page.waitForTimeout(3000);
        break;
      }
    }
  }

  // 6. Take screenshot of character with male voice and body
  const shotPath = path.join(DOWNLOAD_DIR, `GoogleFlow_Kaelen_Final_Character_${Date.now()}.png`);
  await page.screenshot({ path: shotPath });
  console.log('Saved final character screenshot to:', shotPath);

  // 7. Click Done to save Kaelen Vance into project
  const doneBtn = await page.$('button:has-text("Done")');
  if (doneBtn) {
    console.log('Clicking Done to save character to project...');
    await doneBtn.click();
    await page.waitForTimeout(1000);
  }

  await browser.close();
}

assignMaleVoiceAndBody().catch(err => {
  console.error('Error assigning male voice and body:', err);
  process.exit(1);
});
