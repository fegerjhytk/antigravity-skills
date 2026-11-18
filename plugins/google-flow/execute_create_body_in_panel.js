import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

async function generateFullBodyInPanel() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // 1. Go to Characters panel
  console.log('Navigating to Characters...');
  const charTab = await page.$('button:has-text("Characters")');
  if (charTab) {
    await charTab.click();
    await page.waitForTimeout(1000);
  }

  // 2. Open Kaelen Vance character
  const kaelen = await page.$('button:has-text("Kaelen Vance"), [data-character-id]');
  if (kaelen) {
    console.log('Opening Kaelen Vance...');
    await kaelen.click();
    await page.waitForTimeout(1000);
  }

  // 3. Click "Create body" button
  const createBodyBtn = await page.$('button:has-text("Create body"), [role="button"]:has-text("Create body")');
  console.log('Found Create body button:', !!createBodyBtn);
  if (createBodyBtn) {
    await createBodyBtn.click();
    console.log('Clicked Create body button!');
    await page.waitForTimeout(800);
  }

  // 4. Find the prompt input at the bottom
  const promptInput = await page.$('div.ProseMirror[contenteditable="true"], textarea[placeholder*="body" i], textarea');
  console.log('Found prompt input:', !!promptInput);

  if (promptInput) {
    await promptInput.click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Meta+A');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(200);
    const bodyPrompt = 'Full-body standing portrait of Kaelen Vance from head to boots, middle-aged rugged explorer, tailored charcoal canvas duster coat with copper buckles, rugged dark cargo trousers, leather combat boots, standing upright on neutral studio gray background, soft studio lighting, photorealistic.';
    await page.keyboard.insertText(bodyPrompt);
    await page.waitForTimeout(500);

    // 5. Submit generation
    const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
    if (startBtn) {
      console.log('Clicking Start generation for character full body...');
      await startBtn.click();

      // Poll until body generation completes
      const startMs = Date.now();
      while (Date.now() - startMs < 90000) {
        await page.waitForTimeout(3000);
        const elapsed = Math.round((Date.now() - startMs) / 1000);

        const status = await page.evaluate(() => {
          const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"]');
          const text = document.body.innerText || '';
          const match = text.match(/(\d+)%/);
          return { busy: !!busy, percent: match ? match[0] : null };
        });

        console.log(`[${elapsed}s] Full body generation: ${status.percent || (status.busy ? 'busy' : 'rendering')}...`);

        if (elapsed > 20 && !status.busy) {
          console.log('Full body generation complete!');
          await page.waitForTimeout(4000);
          break;
        }
      }
    }
  }

  // 6. Screenshot and download
  const shotPath = path.join(DOWNLOAD_DIR, `GoogleFlow_Kaelen_FullBody_Panel_Generated_${Date.now()}.png`);
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot of full-body character to:', shotPath);

  // 7. Click Done to save
  const doneBtn = await page.$('button:has-text("Done")');
  if (doneBtn) {
    await doneBtn.click();
    console.log('Saved character with Done button.');
    await page.waitForTimeout(1000);
  }

  await browser.close();
}

generateFullBodyInPanel().catch(err => {
  console.error('Error generating full body in panel:', err);
  process.exit(1);
});
