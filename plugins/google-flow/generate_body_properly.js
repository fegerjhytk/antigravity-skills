import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

async function generateFullBodyProperly() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // 1. Click "Create body"
  const createBodyBtn = await page.$('button:has-text("Create body"), [role="button"]:has-text("Create body")');
  console.log('Found Create body button:', !!createBodyBtn);
  if (createBodyBtn) {
    await createBodyBtn.click();
    console.log('Clicked Create body!');
    await page.waitForTimeout(600);
  }

  // 2. Find the active bottom prompt box
  const promptInput = await page.$('div.ProseMirror[contenteditable="true"], textarea[placeholder*="Describe body" i], textarea[placeholder*="body" i], textarea');
  console.log('Found prompt input:', !!promptInput);

  if (promptInput) {
    await promptInput.click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Meta+A');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(200);
    const bodyPrompt = 'Full-length standing portrait of Kaelen Vance from head to boots, middle-aged rugged explorer, wearing tailored charcoal canvas coat with copper buckles, rugged dark cargo pants, and leather combat boots, neutral studio gray background, soft lighting, photorealistic.';
    await page.keyboard.insertText(bodyPrompt);
    await page.waitForTimeout(500);

    // 3. Click the arrow button in the prompt bar
    const sendBtn = await page.$('button:has-text("arrow_forward"), button[aria-label="Start generation"], button[aria-label="Send"]');
    if (sendBtn) {
      console.log('Clicking Send arrow button for body...');
      await sendBtn.click();
      console.log('Body generation triggered! Waiting for completion...');

      const startMs = Date.now();
      while (Date.now() - startMs < 90000) {
        await page.waitForTimeout(3000);
        const elapsed = Math.round((Date.now() - startMs) / 1000);

        const status = await page.evaluate(() => {
          const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"]');
          const text = document.body.innerText || '';
          const match = text.match(/(\d+)%/);
          return { isBusy: !!busy, percent: match ? match[0] : null };
        });

        console.log(`[${elapsed}s] Body render: ${status.percent || (status.isBusy ? 'busy' : 'rendering')}...`);

        if (elapsed > 20 && !status.isBusy) {
          console.log('Full body rendered!');
          await page.waitForTimeout(3000);
          break;
        }
      }
    }
  }

  // 4. Take screenshot of the character with the full body active
  const shotPath = path.join(DOWNLOAD_DIR, `GoogleFlow_Kaelen_With_FullBody_Rendered_${Date.now()}.png`);
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot to:', shotPath);

  // Click Done to save character to project
  const doneBtn = await page.$('button:has-text("Done")');
  if (doneBtn) {
    await doneBtn.click();
    console.log('Saved character with Done button.');
    await page.waitForTimeout(1000);
  }

  await browser.close();
}

generateFullBodyProperly().catch(err => {
  console.error('Error in generateFullBodyProperly:', err);
  process.exit(1);
});
