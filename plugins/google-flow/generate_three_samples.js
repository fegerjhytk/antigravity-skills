import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const SAMPLES = [
  {
    type: 'character_builder',
    label: 'Character_Sheet_3Panel',
    skill: 'character-builder',
    prompt: 'A 3-panel character reference sheet of a Japanese woman in her late 20s, neutral expression. Left panel: full-body front view. Center panel: full-body back view. Right panel: tight chest-up face lock. Plain black sleeveless baseline tank, mid-gray 18% neutral seamless studio backdrop, shadowless soft wrap lighting, zero cast shadow, hyper-detailed skin pores, natural hair strands, unretouched photorealism'
  },
  {
    type: 'banana_pro_director',
    label: 'Cinematic_Scene_Plate',
    skill: 'banana-pro-director-30',
    prompt: 'Cinematic wide angle establishing shot of a quiet Kyoto alleyway at dusk during twilight, soft lanterns casting warm amber glow onto wet stone cobblestones, distant cedar trees shrouded in evening mist, shot on 35mm anamorphic prime lens, subtle film grain, natural color grading, hyper-detailed textures, photorealistic cinematic scene plate'
  },
  {
    type: 'realistic_image_prompts',
    label: 'Photorealistic_Portrait',
    skill: 'realistic-image-prompts',
    prompt: 'Close-up eye-level portrait of a 32-year-old Scandinavian man with faint freckles and subtle laugh lines, natural untamed brown hair, wearing a dark navy wool crewneck sweater. Soft diffused overcast window light from camera left creating natural gentle catchlights in the hazel eyes. Shot on 85mm prime lens at f/2.0, shallow depth of field with soft creamy bokeh, visible skin pores, fine peach fuzz, authentic unretouched skin texture, natural color balance'
  }
];

async function runGenerations() {
  const downloadDir = '/Users/admin/Downloads';
  if (!fs.existsSync(downloadDir)) {
    fs.mkdirSync(downloadDir, { recursive: true });
  }

  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  console.log('Attached to Flow page:', page.url());
  await page.bringToFront();

  // Dismiss any dialogs or menus
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  const allDownloaded = {};

  for (let idx = 0; idx < SAMPLES.length; idx++) {
    const sample = SAMPLES[idx];
    console.log(`\n========================================`);
    console.log(`[${idx + 1}/3] Generating ${sample.label} (${sample.skill})...`);
    console.log(`Prompt: "${sample.prompt.slice(0, 80)}..."`);

    // 1. Snapshot current image URLs before submission
    const preImages = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img'))
        .map(i => i.src)
        .filter(s => s && (s.includes('googleusercontent.com') || s.includes('flow-content.google') || s.includes('/asb/') || s.startsWith('blob:')));
    });

    // 2. Clear and fill ProseMirror
    const pm = await page.$('div.ProseMirror[contenteditable="true"]');
    if (!pm) {
      throw new Error('ProseMirror not found on page');
    }

    await pm.click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Meta+A');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(200);
    await page.keyboard.insertText(sample.prompt);
    await page.waitForTimeout(500);

    // 3. Click Start generation
    const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
    if (!startBtn) {
      throw new Error('Start generation button not found');
    }

    await startBtn.click();
    console.log('Submission clicked! Waiting for generation to complete...');

    // 4. Poll for new image cards
    const startTime = Date.now();
    const maxWaitMs = 150000;
    let freshImages = [];

    while (Date.now() - startTime < maxWaitMs) {
      await page.waitForTimeout(4000);
      const elapsed = Math.round((Date.now() - startTime) / 1000);

      const status = await page.evaluate(() => {
        const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"], .rendering-card');
        const text = document.body.innerText || '';
        const match = text.match(/(\d+)%/);

        const imgs = Array.from(document.querySelectorAll('img')).map(img => {
          const r = img.getBoundingClientRect();
          return {
            src: img.src,
            w: r.width,
            h: r.height,
            nw: img.naturalWidth,
            nh: img.naturalHeight
          };
        }).filter(item => {
          if (!item.src) return false;
          if (item.src.includes('avatar') || item.src.includes('favicon') || item.src.includes('icon') || item.src.includes('logo')) return false;
          return item.w > 80 || item.nw > 150;
        });

        return {
          isBusy: !!busy,
          percent: match ? match[0] : null,
          imgs
        };
      });

      console.log(`  [${elapsed}s] Progress: ${status.percent || 'running'} (Busy: ${status.isBusy}, Total visible: ${status.imgs.length})`);

      const fresh = status.imgs.filter(item => !preImages.includes(item.src));
      if (fresh.length > 0) {
        freshImages = fresh;
        if (fresh.length >= 4 && !status.isBusy) {
          console.log(`  All 4 variants rendered!`);
          await page.waitForTimeout(5000);
          break;
        }
      }

      if (elapsed > 25 && !status.isBusy && status.imgs.length > preImages.length) {
        freshImages = status.imgs.filter(item => !preImages.includes(item.src));
        await page.waitForTimeout(4000);
        break;
      }
    }

    // 5. Download the fresh images
    console.log(`  Downloading ${freshImages.length} variants for ${sample.label}...`);
    const savedForSample = [];
    const ts = Date.now();

    for (let v = 0; v < freshImages.length; v++) {
      const src = freshImages[v].src;
      let buffer;

      try {
        if (src.startsWith('blob:')) {
          const b64 = await page.evaluate(async (url) => {
            const res = await fetch(url);
            const blob = await res.blob();
            return new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => {
                const res = reader.result;
                resolve(res.includes(',') ? res.split(',')[1] : res);
              };
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });
          }, src);
          buffer = Buffer.from(b64, 'base64');
        } else {
          const b64 = await page.evaluate(async (url) => {
            const res = await fetch(url);
            const buf = await res.arrayBuffer();
            let bin = '';
            const bytes = new Uint8Array(buf);
            for (let b = 0; b < bytes.byteLength; b++) {
              bin += String.fromCharCode(bytes[b]);
            }
            return btoa(bin);
          }, src);
          buffer = Buffer.from(b64, 'base64');
        }

        const outName = `GoogleFlow_${sample.label}_16x9_v${v + 1}_${ts}.png`;
        const outPath = path.join(downloadDir, outName);
        fs.writeFileSync(outPath, buffer);
        console.log(`  Saved: ${outPath} (${buffer.length} bytes)`);
        savedForSample.push(outPath);
      } catch (err) {
        console.warn(`  Failed to download variant ${v + 1}:`, err);
      }
    }

    allDownloaded[sample.label] = savedForSample;
    await page.waitForTimeout(3000);
  }

  // Final overview screenshot of the entire updated project canvas
  const canvasPath = path.join(downloadDir, `GoogleFlow_Three_Samples_Canvas_${Date.now()}.png`);
  await page.screenshot({ path: canvasPath });
  console.log(`Saved canvas overview: ${canvasPath}`);

  console.log('\n========================================');
  console.log('ALL THREE GENERATIONS COMPLETE!');
  console.log(JSON.stringify({
    success: true,
    results: allDownloaded,
    canvasOverview: canvasPath
  }, null, 2));

  await browser.close();
}

runGenerations().catch(err => {
  console.error('Fatal generation error:', err);
  process.exit(1);
});
