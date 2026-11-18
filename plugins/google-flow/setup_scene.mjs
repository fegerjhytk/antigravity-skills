import { chromium } from 'playwright-core';

async function setupScene() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // Rename title input
  const titleInput = await page.$('input[placeholder="Editable text"], input[value*="Untitled Scene"]');
  if (titleInput) {
    await titleInput.click();
    await page.keyboard.press('Meta+A');
    await page.keyboard.press('Backspace');
    await page.keyboard.insertText('Kaelen Vance - Sunken Observatorium');
    await page.keyboard.press('Enter');
    console.log('Renamed scene to Kaelen Vance - Sunken Observatorium');
  }

  // Click Done to save the scene in Scenes panel
  const doneBtn = await page.$('button[aria-label="Done editing scene"], button:has-text("Done")');
  if (doneBtn) {
    await doneBtn.click();
    await page.waitForTimeout(1500);
    console.log('Saved scene in Scenes panel.');
  }

  await browser.close();
}

setupScene().catch(console.error);
