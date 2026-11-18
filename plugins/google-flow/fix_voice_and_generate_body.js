import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

async function fixVoiceAndBody() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // 1. Remove the female voice
  console.log('Removing female voice...');
  const removeBtn = await page.$('button:has-text("Remove")');
  if (removeBtn) {
    await removeBtn.click();
    await page.waitForTimeout(500);
  }

  // 2. Open voice selection
  console.log('Opening voice selector...');
  const voiceSelectBtn = await page.$('button:has-text("Select a voice")');
  if (voiceSelectBtn) {
    await voiceSelectBtn.click();
    await page.waitForTimeout(800);

    // Scan all available voice choices
    const voiceList = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('[role="option"], .voice-option, mat-list-item, div:has(> .voice-name), button'));
      return items.map((el, i) => ({
        index: i,
        text: el.innerText.trim(),
        tag: el.tagName
      })).filter(x => x.text && x.text.length < 100);
    });
    console.log('Voice options found:', JSON.stringify(voiceList, null, 2));

    // Look specifically for male voices
    const maleVoice = await page.$('[role="option"]:has-text("Male"), [role="option"]:has-text("Deep"), [role="option"]:has-text("Raspy"), [role="option"]:has-text("Warm"), button:has-text("Male"), .voice-option:has-text("Male")');
    if (maleVoice) {
      console.log('Selected male voice element!');
      await maleVoice.click();
      await page.waitForTimeout(500);
    } else {
      // Pick an option that does not say Female
      const options = await page.$$('[role="option"]');
      for (const opt of options) {
        const text = await opt.innerText();
        if (!text.toLowerCase().includes('female') && (text.toLowerCase().includes('male') || text.toLowerCase().includes('deep') || text.toLowerCase().includes('baritone') || text.toLowerCase().includes('low') || text.toLowerCase().includes('calm'))) {
          console.log(`Choosing voice: ${text}`);
          await opt.click();
          await page.waitForTimeout(500);
          break;
        }
      }
    }
  }

  // 3. Enter Full Body & Outfit prompt
  console.log('Entering full body description...');
  const bodyInput = await page.$('div.ProseMirror[contenteditable="true"], textarea[placeholder*="Describe body" i], textarea');
  if (bodyInput) {
    await bodyInput.click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Meta+A');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(200);
    const bodyPrompt = 'Full-length full-body standing portrait of Kaelen Vance, a middle-aged rugged explorer, wearing a tailored charcoal dark heavy canvas duster coat with copper buckles, dark cargo trousers, weathered combat boots, mechanical brass optical gauntlet on left forearm, full body visible from head to boots, natural upright posture, neutral studio gray background, soft wrap lighting, photorealistic hyper-detailed textures.';
    await page.keyboard.insertText(bodyPrompt);
    await page.waitForTimeout(500);
  }

  // 4. Submit body generation
  console.log('Triggering body generation...');
  const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
  if (startBtn) {
    await startBtn.click();
    console.log('Submitted body generation! Waiting for completion...');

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

      console.log(`[${elapsed}s] Body rendering: ${isBusy.pct || (isBusy.busy ? 'busy' : 'rendering')}...`);

      if (elapsed > 20 && !isBusy.busy) {
        console.log('Full body generation finished!');
        await page.waitForTimeout(3000);
        break;
      }
    }
  }

  // Take screenshot of the complete character with voice and body
  const shotPath = path.join(DOWNLOAD_DIR, `GoogleFlow_Kaelen_FullBody_MaleVoice_${Date.now()}.png`);
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot to:', shotPath);

  // Click Done to lock character into project
  const doneBtn = await page.$('button:has-text("Done")');
  if (doneBtn) {
    console.log('Saving character with Done button...');
    await doneBtn.click();
    await page.waitForTimeout(1000);
  }

  await browser.close();
}

fixVoiceAndBody().catch(err => {
  console.error('Error in fixVoiceAndBody:', err);
  process.exit(1);
});
