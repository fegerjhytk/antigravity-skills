import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

const CHAR_PROMPT = 'Kaelen Vance, a rugged rogue explorer in his early 30s with silver-streaked dark hair, wearing a tailored heavy dark canvas coat with copper buckles and a worn leather gauntlet, neutral expression, centered face lock portrait on seamless neutral gray background, soft shadowless lighting, hyper-detailed skin pores, photorealistic.';

async function createCharacterInPanel() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // 1. Click Characters in sidebar
  const charSidebarBtn = await page.$('button:has-text("Characters")');
  if (charSidebarBtn) {
    await charSidebarBtn.click();
    await page.waitForTimeout(1000);
  }

  // Check if we are on "New character" view or need to click "New character"
  const newCharBtn = await page.$('button:has-text("New character"), [role="button"]:has-text("New character")');
  if (newCharBtn) {
    await newCharBtn.click();
    await page.waitForTimeout(800);
  }

  // 2. Find prompt input in Character builder
  const inputSelectors = [
    'div.ProseMirror[contenteditable="true"]',
    'textarea[placeholder*="Describe your character" i]',
    'input[placeholder*="Describe your character" i]',
    'textarea',
    '[role="textbox"]'
  ];

  let charInput = null;
  for (const s of inputSelectors) {
    const el = await page.$(s);
    if (el && await el.isVisible().catch(() => false)) {
      charInput = el;
      break;
    }
  }

  if (!charInput) throw new Error('Character prompt input not found');

  console.log('Entering character prompt into Characters panel...');
  await charInput.click();
  await page.waitForTimeout(200);
  await page.keyboard.press('Meta+A');
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(200);
  await page.keyboard.insertText(CHAR_PROMPT);
  await page.waitForTimeout(500);

  // 3. Click generate arrow button
  const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
  if (!startBtn) throw new Error('Start generation button not found in Character panel');

  console.log('Generating character in Characters panel...');
  await startBtn.click();

  // 4. Wait for character generation to complete
  const startMs = Date.now();
  while (Date.now() - startMs < 90000) {
    await page.waitForTimeout(3000);
    const elapsed = Math.round((Date.now() - startMs) / 1000);

    const isBusy = await page.evaluate(() => {
      const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"], .rendering-card');
      const text = document.body.innerText || '';
      const pct = text.match(/(\d+)%/);
      return { busy: !!busy, pct: pct ? pct[0] : null };
    });

    console.log(`[${elapsed}s] Character generation: ${isBusy.pct || (isBusy.busy ? 'busy' : 'rendering')}...`);

    // Check if character cards appeared
    const cards = await page.$$('img[alt*="character" i], .character-card, [data-character-id], img');
    if (elapsed > 20 && !isBusy.busy) {
      console.log('Character generated successfully!');
      await page.waitForTimeout(3000);
      break;
    }
  }

  // Take screenshot of the Character panel result
  const shotPath = path.join(DOWNLOAD_DIR, `GoogleFlow_Character_Panel_Created_${Date.now()}.png`);
  await page.screenshot({ path: shotPath });
  console.log(`Saved Character panel screenshot: ${shotPath}`);

  await browser.close();
}

createCharacterInPanel().catch(err => {
  console.error('Character generation failed:', err);
  process.exit(1);
});
