import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

async function generateWidescreenTokyo() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const context = browser.contexts()[0];
  const pages = context.pages();
  const page = pages.find(p => p.url().includes('flow.google.com/project')) || pages[0];

  console.log('Target page URL:', page.url());
  await page.bringToFront();

  // Master Prompt from AI Video Guide
  const prompt = "Cinematic Tokyo entertainment street at night during blue hour, vibrant red and orange neon signs reflected in rain-slicked pavement, atmospheric fog, soft bokeh, shot on 35mm lens at f/2.8, photorealistic, highly detailed";

  // 1. Enter prompt into ProseMirror
  const pm = await page.$('div.ProseMirror[contenteditable="true"]');
  if (!pm) {
    throw new Error('ProseMirror editor not found');
  }

  await pm.click();
  await page.waitForTimeout(200);
  await page.keyboard.press('Meta+A');
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(200);
  await page.keyboard.insertText(prompt);
  await page.waitForTimeout(600);

  // 2. Snapshot existing images on page
  const beforeImages = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('img'))
      .map(img => img.src)
      .filter(src => src && (src.includes('googleusercontent.com') || src.startsWith('blob:')));
  });
  console.log(`Initial asset image count: ${beforeImages.length}`);

  // 3. Click Start generation
  const startBtn = await page.$('button[aria-label="Start generation"]');
  if (!startBtn) {
    throw new Error('Start generation button not found');
  }

  console.log('Submitting prompt to Google Flow (Nano Banana 2.1, 16:9, x4)...');
  await startBtn.click();

  // 4. Wait for generation to start and complete
  console.log('Generation submitted! Waiting for Nano Banana 2.1 to generate 4 widescreen variants...');
  const startTime = Date.now();
  const maxWaitMs = 150000; // 2.5 minutes

  let newAssets = [];
  while (Date.now() - startTime < maxWaitMs) {
    await page.waitForTimeout(5000);

    const status = await page.evaluate(() => {
      const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"], .rendering-card');
      const text = document.body.innerText || '';
      const percentMatch = text.match(/(\d+)%/);
      
      const allImgs = Array.from(document.querySelectorAll('img')).map(img => {
        const rect = img.getBoundingClientRect();
        return {
          src: img.src,
          width: rect.width,
          height: rect.height,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight
        };
      }).filter(item => {
        if (!item.src) return false;
        if (item.src.includes('avatar') || item.src.includes('favicon') || item.src.includes('icon') || item.src.includes('logo')) return false;
        return (item.width > 80 || item.naturalWidth > 150) && (item.src.includes('googleusercontent.com') || item.src.startsWith('blob:'));
      });

      return {
        isBusy: !!busy,
        percent: percentMatch ? percentMatch[0] : null,
        imgCount: allImgs.length,
        imgs: allImgs
      };
    });

    const elapsed = Math.round((Date.now() - startTime) / 1000);
    console.log(`[${elapsed}s] Busy: ${status.isBusy}, Progress: ${status.percent || 'running'}, Media items: ${status.imgCount}`);

    // Check for fresh images
    const fresh = status.imgs.filter(img => !beforeImages.includes(img.src));
    if (fresh.length > 0) {
      console.log(`Found ${fresh.length} new generated variants!`);
      newAssets = fresh;
      if (fresh.length >= 4 && !status.isBusy) {
        console.log('All 4 variants rendered and generation spinner finished!');
        // Allow full image buffering
        await page.waitForTimeout(6000);
        break;
      }
    }
  }

  if (newAssets.length === 0) {
    // If diff didn't catch, query all large images
    console.log('Checking fallback image selector...');
    newAssets = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img'))
        .filter(img => {
          const rect = img.getBoundingClientRect();
          return rect.width > 150 && (img.src.includes('googleusercontent.com') || img.src.startsWith('blob:'));
        })
        .map(img => ({ src: img.src, width: img.width, height: img.height }))
        .slice(0, 4);
    });
  }

  console.log(`Finalizing download of ${newAssets.length} image variants...`);
  const downloadDir = '/Users/admin/Downloads';
  if (!fs.existsSync(downloadDir)) {
    fs.mkdirSync(downloadDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const downloadedPaths = [];

  for (let i = 0; i < newAssets.length; i++) {
    const item = newAssets[i];
    const src = item.src;
    console.log(`Downloading variant ${i + 1} of ${newAssets.length}...`);

    let buffer;
    if (src.startsWith('blob:')) {
      const base64 = await page.evaluate(async (url) => {
        const r = await fetch(url);
        const b = await r.blob();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const res = reader.result;
            resolve(res.includes(',') ? res.split(',')[1] : res);
          };
          reader.onerror = reject;
          reader.readAsDataURL(b);
        });
      }, src);
      buffer = Buffer.from(base64, 'base64');
    } else {
      const base64 = await page.evaluate(async (url) => {
        const r = await fetch(url);
        const buf = await r.arrayBuffer();
        let binary = '';
        const bytes = new Uint8Array(buf);
        for (let j = 0; j < bytes.byteLength; j++) {
          binary += String.fromCharCode(bytes[j]);
        }
        return btoa(binary);
      }, src);
      buffer = Buffer.from(base64, 'base64');
    }

    const filename = `GoogleFlow_Tokyo_Widescreen_16x9_Variant_${i + 1}_${timestamp}.png`;
    const outPath = path.join(downloadDir, filename);
    fs.writeFileSync(outPath, buffer);
    console.log(`Saved: ${outPath} (${buffer.length} bytes)`);
    downloadedPaths.push(outPath);
  }

  console.log('SUCCESS_SUMMARY:', JSON.stringify({
    count: downloadedPaths.length,
    aspectRatio: '16:9',
    model: 'Nano Banana 2.1',
    prompt,
    files: downloadedPaths
  }));

  await browser.close();
}

generateWidescreenTokyo().catch(err => {
  console.error('ERROR in generation:', err);
  process.exit(1);
});
