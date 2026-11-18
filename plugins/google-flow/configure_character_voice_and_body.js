import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

async function configureVoiceAndBody() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // 1. Rename Character from "Untitled character" to "Kaelen Vance"
  console.log('Renaming character...');
  const editTitleBtn = await page.$('button:has-text("Untitled character"), [aria-label*="edit name" i], h1:has-text("Untitled character"), input.character-name-input');
  // Try finding the editable title or pencil button
  const pencil = await page.$('button:has([data-icon*="edit"]), button[aria-label*="edit" i]');
  if (pencil) {
    await pencil.click();
    await page.waitForTimeout(300);
    await page.keyboard.press('Meta+A');
    await page.keyboard.insertText('Kaelen Vance');
    await page.keyboard.press('Enter');
  }

  // 2. Click "Create body"
  const createBodyBtn = await page.$('button:has-text("Create body"), [role="button"]:has-text("Create body")');
  console.log('Found Create body button:', !!createBodyBtn);
  if (createBodyBtn) {
    console.log('Clicking Create body...');
    await createBodyBtn.click();
    await page.waitForTimeout(1000);

    // Wait for body generation if it triggers a render
    const startMs = Date.now();
    while (Date.now() - startMs < 60000) {
      await page.waitForTimeout(3000);
      const isBusy = await page.evaluate(() => {
        const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"]');
        return !!busy;
      });
      if (!isBusy && Date.now() - startMs > 10000) {
        console.log('Body generation completed or loaded!');
        break;
      }
    }
  }

  // 3. Click "Select a voice"
  const voiceBtn = await page.$('button:has-text("Select a voice"), [role="button"]:has-text("Select a voice")');
  console.log('Found Select a voice button:', !!voiceBtn);
  if (voiceBtn) {
    console.log('Clicking Select a voice...');
    await voiceBtn.click();
    await page.waitForTimeout(800);

    // Inspect available voice options
    const voices = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('[role="option"], .voice-item, [role="menuitem"], mat-list-item, button'));
      return items.map(el => el.innerText.trim()).filter(t => t.length > 0 && t.length < 50);
    });
    console.log('Available voices:', voices.slice(0, 15));

    // Select a deep/calm male voice if available (or the first suitable one)
    const voiceChoice = await page.$('[role="option"]:has-text("Deep"), [role="option"]:has-text("Male"), [role="option"]:has-text("Calm"), [role="option"]');
    if (voiceChoice) {
      await voiceChoice.click();
      console.log('Selected voice option!');
      await page.waitForTimeout(500);
    }
  }

  // 4. Set character info / acting notes
  const descInput = await page.$('textarea[placeholder*="Describe how your character acts" i], textarea');
  if (descInput) {
    console.log('Adding character behavioral info...');
    await descInput.click();
    await page.keyboard.insertText('Calm, observant, weathered temporal cartographer with a low resonant voice. Speaks with measured deliberation.');
    await page.waitForTimeout(400);
  }

  // Take screenshot of the configured character
  const shotPath = path.join(DOWNLOAD_DIR, `GoogleFlow_Kaelen_Configured_Body_Voice_${Date.now()}.png`);
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot to:', shotPath);

  // Click Done to save character to project
  const doneBtn = await page.$('button:has-text("Done")');
  if (doneBtn) {
    console.log('Clicking Done to save character...');
    await doneBtn.click();
    await page.waitForTimeout(1000);
  }

  await browser.close();
}

configureVoiceAndBody().catch(err => {
  console.error('Configuration error:', err);
  process.exit(1);
});
