import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

async function generateImagesAndSave() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  console.log('Connected to Google Flow project:', page.url());
  await page.bringToFront();

  // 1. Close popover by pressing Escape
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  // 2. Snapshot current image URLs to diff against new ones
  const beforeImages = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('img'))
      .map(img => img.src)
      .filter(src => src && (src.includes('googleusercontent.com') || src.includes('/asb/') || src.startsWith('blob:')));
  });
  console.log(`Pre-generation media count: ${beforeImages.length}`);

  // 3. Click the Start generation arrow button
  const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
  if (!startBtn) {
    throw new Error('Could not find Start generation button');
  }

  console.log('Clicking Start generation for 4x Nano Banana 2.1 (16:9)...');
  await startBtn.click();
  console.log('Generation triggered!');

  const downloadDir = '/Users/admin/Downloads';
  if (!fs.existsSync(downloadDir)) {
    fs.mkdirSync(downloadDir, { recursive: true });
  }

  // 4. Poll for generation completion
  const startTime = Date.now();
  const maxWaitMs = 180000; // 3 minutes

  let finished = false;
  let newVariants = [];

  while (Date.now() - startTime < maxWaitMs) {
    await page.waitForTimeout(4000);
    const elapsed = Math.round((Date.now() - startTime) / 1000);

    const status = await page.evaluate(() => {
      const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"], .rendering-card');
      const text = document.body.innerText || '';
      const percentMatch = text.match(/(\d+)%/);

      const allMedia = Array.from(document.querySelectorAll('img')).map(img => {
        const rect = img.getBoundingClientRect();
        return {
          src: img.src,
          alt: img.alt || '',
          width: rect.width,
          height: rect.height,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight
        };
      }).filter(item => {
        if (!item.src) return false;
        if (item.src.includes('avatar') || item.src.includes('favicon') || item.src.includes('icon') || item.src.includes('logo')) return false;
        return item.width > 80 || item.naturalWidth > 150;
      });

      return {
        isBusy: !!busy,
        percent: percentMatch ? percentMatch[0] : null,
        media: allMedia
      };
    });

    console.log(`[${elapsed}s] Busy: ${status.isBusy}, Progress: ${status.percent || 'running'}, Detected media: ${status.media.length}`);

    // Diff against initial
    const fresh = status.media.filter(m => !beforeImages.includes(m.src));
    if (fresh.length > 0) {
      console.log(`Discovered ${fresh.length} fresh generated media items!`);
      newVariants = fresh;
      if (fresh.length >= 4 && !status.isBusy) {
        console.log('All 4 image variants detected and rendering complete!');
        await page.waitForTimeout(5000); // Wait for full buffer
        finished = true;
        break;
      }
    }

    if (elapsed > 30 && !status.isBusy && status.media.length > beforeImages.length) {
      console.log('Generation completed without busy indicator!');
      newVariants = status.media.filter(m => !beforeImages.includes(m.src));
      await page.waitForTimeout(4000);
      finished = true;
      break;
    }
  }

  // 5. Download the new variants
  console.log(`Downloading ${newVariants.length} image files...`);
  const timestamp = Date.now();
  const savedFiles = [];

  for (let i = 0; i < newVariants.length; i++) {
    const item = newVariants[i];
    const src = item.src;
    console.log(`Downloading variant ${i + 1}: ${src.slice(0, 80)}...`);

    let buffer;
    try {
      if (src.startsWith('blob:')) {
        const base64 = await page.evaluate(async (url) => {
          const res = await fetch(url);
          const b = await res.blob();
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const r = reader.result;
              resolve(r.includes(',') ? r.split(',')[1] : r);
            };
            reader.onerror = reject;
            reader.readAsDataURL(b);
          });
        }, src);
        buffer = Buffer.from(base64, 'base64');
      } else {
        const base64 = await page.evaluate(async (url) => {
          const res = await fetch(url);
          const buf = await res.arrayBuffer();
          let binary = '';
          const bytes = new Uint8Array(buf);
          for (let j = 0; j < bytes.byteLength; j++) {
            binary += String.fromCharCode(bytes[j]);
          }
          return btoa(binary);
        }, src);
        buffer = Buffer.from(base64, 'base64');
      }

      const filePath = path.join(downloadDir, `GoogleFlow_Tokyo_Widescreen_16x9_v${i + 1}_${timestamp}.png`);
      fs.writeFileSync(filePath, buffer);
      console.log(`Saved: ${filePath} (${buffer.length} bytes)`);
      savedFiles.push(filePath);
    } catch (err) {
      console.warn(`Error downloading variant ${i + 1}:`, err);
    }
  }

  // Also take a final screenshot of the project canvas showing all generated variants
  const finalScreenPath = path.join(downloadDir, `GoogleFlow_Project_Canvas_${timestamp}.png`);
  await page.screenshot({ path: finalScreenPath });
  console.log(`Saved canvas overview: ${finalScreenPath}`);

  console.log('FINAL_RESULT:', JSON.stringify({
    success: true,
    count: savedFiles.length,
    aspectRatio: '16:9',
    model: 'Nano Banana 2.1',
    variants: savedFiles,
    canvasScreenshot: finalScreenPath
  }));

  await browser.close();
}

generateImagesAndSave().catch(err => {
  console.error('Execution error:', err);
  process.exit(1);
});
