import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

async function downloadGeneratedVideo() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  
  const videoSrc = await page.evaluate(() => {
    const v = document.querySelector('video');
    return v ? (v.currentSrc || v.src) : null;
  });

  console.log('Video source URL:', videoSrc);

  if (videoSrc) {
    const base64 = await page.evaluate(async (url) => {
      const res = await fetch(url);
      const buf = await res.arrayBuffer();
      let binary = '';
      const bytes = new Uint8Array(buf);
      for (let j = 0; j < bytes.byteLength; j++) {
        binary += String.fromCharCode(bytes[j]);
      }
      return btoa(binary);
    }, videoSrc);

    const buffer = Buffer.from(base64, 'base64');
    const outPath = '/Users/admin/Downloads/GoogleFlow_Tokyo_Cinematic_Video_16x9.mp4';
    fs.writeFileSync(outPath, buffer);
    console.log(`Successfully downloaded video to ${outPath} (${buffer.length} bytes)`);
  }

  await browser.close();
}

downloadGeneratedVideo().catch(console.error);
