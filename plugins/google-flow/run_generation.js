import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

async function generateAndDownload() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const context = browser.contexts()[0];
  const pages = context.pages();
  const page = pages.find(p => p.url().includes('flow.google.com/project')) || pages[0];

  console.log('Using page:', page.url());
  await page.bringToFront();

  // Prompt to generate
  const promptText = "Cinematic Tokyo entertainment street at night during blue hour, vibrant red and orange neon signs reflected in rain-slicked pavement, atmospheric fog, soft bokeh, shot on 35mm lens at f/2.8, photorealistic, highly detailed";

  // Find the visible textarea
  const textareas = await page.$$('textarea');
  let targetTextarea = null;
  for (const t of textareas) {
    if (await t.isVisible().catch(() => false)) {
      targetTextarea = t;
      break;
    }
  }

  if (!targetTextarea) {
    throw new Error('Visible textarea not found');
  }

  console.log('Found textarea, filling prompt...');
  await targetTextarea.click();
  await targetTextarea.fill(promptText);
  await page.waitForTimeout(500);

  // Check start generation button
  const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
  if (!startBtn) {
    throw new Error('Start generation button not found');
  }

  console.log('Clicking Start generation button...');
  await startBtn.click();

  console.log('Generation started! Waiting for output...');
  
  // Track existing images before generation to detect new ones
  const initialImages = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('img')).map(img => img.src).filter(src => src && (src.includes('googleusercontent.com') || src.startsWith('blob:')));
  });

  const downloadDir = '/Users/admin/Downloads';
  if (!fs.existsSync(downloadDir)) {
    fs.mkdirSync(downloadDir, { recursive: true });
  }

  // Poll for completion (up to 120s)
  const startTime = Date.now();
  let completed = false;
  let newImageUrls = [];

  while (Date.now() - startTime < 120000) {
    await page.waitForTimeout(4000);

    // Check if generation is in progress
    const isBusy = await page.evaluate(() => {
      const busyEl = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"], .rendering-card');
      const text = document.body.innerText || '';
      const percentMatch = text.match(/(\d+)%/);
      return {
        hasBusyEl: !!busyEl,
        percent: percentMatch ? percentMatch[0] : null
      };
    });

    console.log(`Checking status (${Math.round((Date.now() - startTime) / 1000)}s)...`, isBusy);

    // Scan for high-res generated images in the canvas/workspace
    const currentImages = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.map(img => {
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
        // Large canvas/grid image
        return (item.width > 120 || item.naturalWidth > 200) && (item.src.includes('googleusercontent.com') || item.src.startsWith('blob:'));
      });
    });

    // Check if any of these are new compared to initial
    const fresh = currentImages.filter(img => !initialImages.includes(img.src));
    if (fresh.length > 0) {
      console.log(`Discovered ${fresh.length} fresh generated images!`);
      newImageUrls = fresh;
      // If we see 4 variants or progressbar disappeared
      if (fresh.length >= 4 || !isBusy.hasBusyEl) {
        // Wait a few more seconds for full resolution load
        await page.waitForTimeout(5000);
        completed = true;
        break;
      }
    }
  }

  console.log(`Finalizing download of ${newImageUrls.length} generated images...`);
  const downloadedFiles = [];

  const timestamp = Date.now();
  for (let i = 0; i < newImageUrls.length; i++) {
    const imgInfo = newImageUrls[i];
    const mediaUrl = imgInfo.src;
    console.log(`Downloading variant ${i + 1}: ${mediaUrl.slice(0, 80)}...`);

    let buffer;
    if (mediaUrl.startsWith('blob:')) {
      const base64Data = await page.evaluate(async (url) => {
        const res = await fetch(url);
        const blob = await res.blob();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const result = reader.result;
            resolve(result.includes(',') ? result.split(',')[1] : result);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }, mediaUrl);
      buffer = Buffer.from(base64Data, 'base64');
    } else {
      // Fetch via browser context to keep session cookies
      const base64Data = await page.evaluate(async (url) => {
        const res = await fetch(url);
        const arrayBuf = await res.arrayBuffer();
        let binary = '';
        const bytes = new Uint8Array(arrayBuf);
        for (let b = 0; b < bytes.byteLength; b++) {
          binary += String.fromCharCode(bytes[b]);
        }
        return btoa(binary);
      }, mediaUrl);
      buffer = Buffer.from(base64Data, 'base64');
    }

    const fileName = `google_flow_tokyo_16x9_v${i + 1}_${timestamp}.png`;
    const destPath = path.join(downloadDir, fileName);
    fs.writeFileSync(destPath, buffer);
    console.log(`Saved: ${destPath} (${buffer.length} bytes)`);
    downloadedFiles.push(destPath);
  }

  console.log('ALL DOWNLOADS COMPLETED:', JSON.stringify(downloadedFiles));
  await browser.close();
}

generateAndDownload().catch(console.error);
