import { chromium } from 'playwright-core';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

async function run() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  console.log('1. Cleaning Character Info textarea...');
  const textarea = await page.$('textarea[placeholder*="how your character acts"]');
  if (textarea) {
    await textarea.click();
    await page.keyboard.press('Meta+A');
    await page.keyboard.press('Backspace');
    await page.keyboard.insertText('A stoic, weathered explorer with a sharp gaze, deliberate movements, and calm, rugged demeanor.');
    console.log('Character Info updated properly.');
  }

  console.log('2. Clicking "Create body" toggle/button...');
  const createBodyBtn = await page.$('button:has-text("Create body")');
  if (createBodyBtn) {
    await createBodyBtn.click();
    console.log('Clicked "Create body" button.');
    await page.waitForTimeout(1000);
  }

  console.log('3. Focusing ProseMirror bottom prompt bar...');
  const prosemirror = await page.$('.ProseMirror');
  if (!prosemirror) {
    throw new Error('ProseMirror prompt bar not found!');
  }

  await prosemirror.click();
  await page.waitForTimeout(300);
  await page.keyboard.press('Meta+A');
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(200);

  const bodyPrompt = 'Full-body standing portrait of Kaelen Vance from head to combat boots, middle-aged rugged explorer, tailored charcoal canvas duster coat with brass buckles, dark cargo trousers, leather boots, standing upright against clean studio background, sharp focus, 8k photorealistic.';
  console.log('Typing body prompt into bottom bar:', bodyPrompt);
  await page.keyboard.insertText(bodyPrompt);
  await page.waitForTimeout(1000);

  // Check arrow_forward state
  const btnState = await page.evaluate(() => {
    const btn = document.querySelector('button[aria-label="Start generation"]');
    return {
      found: !!btn,
      disabled: btn ? btn.disabled : null,
      aria: btn ? btn.getAttribute('aria-label') : null
    };
  });
  console.log('Start generation button state:', btnState);

  if (btnState.found && !btnState.disabled) {
    console.log('Clicking Start generation button...');
    await page.click('button[aria-label="Start generation"]');

    console.log('Monitoring generation progress...');
    const startMs = Date.now();
    while (Date.now() - startMs < 120000) {
      await page.waitForTimeout(3000);
      const elapsed = Math.round((Date.now() - startMs) / 1000);

      const status = await page.evaluate(() => {
        const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"]');
        const text = document.body.innerText || '';
        const match = text.match(/(\d+)%/);
        const images = Array.from(document.querySelectorAll('img')).map(i => i.src).filter(s => s && !s.includes('data:image/svg'));
        return { busy: !!busy, percent: match ? match[0] : null, imgCount: images.length };
      });

      console.log(`[${elapsed}s] Body rendering: ${status.percent || (status.busy ? 'busy' : 'idle')}, images: ${status.imgCount}`);

      if (elapsed > 15 && !status.busy) {
        console.log('Generation appears finished!');
        await page.waitForTimeout(5000);
        break;
      }
    }
  } else {
    console.log('Arrow button is still disabled or not found!');
  }

  const shotPath = path.join(DOWNLOAD_DIR, `GoogleFlow_Kaelen_FullBody_Result_${Date.now()}.png`);
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot to:', shotPath);

  await browser.close();
}

run().catch(console.error);
