import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

const PROMPTS = [
  {
    category: 'character_builder',
    label: 'Character_Sheet',
    skill: 'character-builder',
    prompt: 'A full character design turnaround reference sheet featuring an original fictional female cyber-investigator, three angles: front full-body, back full-body, and close-up face portrait. Neutral studio gray background, soft shadowless diffuse lighting, sharp detailed textures, 16:9 widescreen concept art character sheet.'
  },
  {
    category: 'banana_pro_director',
    label: 'Normal_Cinematic_Scene',
    skill: 'banana-pro-director-30',
    prompt: 'Cinematic wide angle establishing shot of a quiet misty Kyoto mountain temple garden at dusk, warm stone lanterns illuminating wet moss-covered steps, soft evening fog drifting through pine trees, shot on 35mm anamorphic lens, soft bokeh, rich natural colors, highly detailed atmospheric scene plate.'
  },
  {
    category: 'realistic_image_prompts',
    label: 'Realistic_Portrait',
    skill: 'realistic-image-prompts',
    prompt: 'Eye-level realistic photographic portrait of an architect in a modern minimalist wood-and-glass studio, natural overcast daylight streaming from tall side windows, authentic skin textures, natural hair, dark linen shirt, shot on 85mm portrait lens at f/2.0, shallow depth of field, sharp focus, unretouched lifelike photograph.'
  }
];

async function ensureImageMode(page) {
  const trigger = await page.$('button[aria-label="Settings trigger"]');
  const text = trigger ? await trigger.innerText() : '';
  if (!text.includes('Nano Banana')) {
    console.log('Re-setting mode to Image (Nano Banana 2.1, 16:9, x4)...');
    await trigger.click();
    await page.waitForTimeout(400);

    await page.evaluate(() => {
      const toggles = Array.from(document.querySelectorAll('mat-button-toggle'));
      const img = toggles.find(t => t.innerText && t.innerText.includes('Image'));
      if (img) (img.querySelector('button') || img).click();
      const r = toggles.find(t => t.innerText && t.innerText.includes('16:9'));
      if (r) (r.querySelector('button') || r).click();
      const x4 = toggles.find(t => t.innerText && t.innerText.trim() === 'x4');
      if (x4) (x4.querySelector('button') || x4).click();
    });

    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }
}

async function run() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();
  await page.keyboard.press('Escape');

  const generatedFiles = {};

  for (let i = 0; i < PROMPTS.length; i++) {
    const item = PROMPTS[i];
    console.log(`\n========================================`);
    console.log(`Starting [${i + 1}/3]: ${item.label} (${item.skill})`);
    console.log(`Prompt: "${item.prompt}"`);

    await ensureImageMode(page);

    // Snapshot existing images
    const existingImgs = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img'))
        .map(el => el.src)
        .filter(s => s && (s.includes('googleusercontent.com') || s.includes('flow-content.google') || s.includes('/asb/') || s.startsWith('blob:')));
    });

    // Enter prompt into ProseMirror
    const pm = await page.$('div.ProseMirror[contenteditable="true"]');
    await pm.click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Meta+A');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(200);
    await page.keyboard.insertText(item.prompt);
    await page.waitForTimeout(500);

    // Click Start generation
    const startBtn = await page.$('button[aria-label="Start generation"]');
    await startBtn.click();
    console.log('Submitted! Waiting for Nano Banana 2.1 to generate 4 widescreen variants...');

    // Poll for new images
    const startMs = Date.now();
    let newAssets = [];

    while (Date.now() - startMs < 90000) {
      await page.waitForTimeout(4000);
      const elapsed = Math.round((Date.now() - startMs) / 1000);

      const res = await page.evaluate(() => {
        const busy = document.querySelector('[role="progressbar"], .loading-spinner, [aria-busy="true"], .rendering-card');
        const text = document.body.innerText || '';
        const pct = text.match(/(\d+)%/);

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
          percent: pct ? pct[0] : null,
          imgs
        };
      });

      console.log(`  [${elapsed}s] Progress: ${res.percent || 'running'} (busy: ${res.isBusy}, visible: ${res.imgs.length})`);

      const fresh = res.imgs.filter(img => !existingImgs.includes(img.src));
      if (fresh.length > 0) {
        newAssets = fresh;
        if (fresh.length >= 4 && !res.isBusy) {
          console.log(`  All 4 variants rendered!`);
          await page.waitForTimeout(4000);
          break;
        }
      }

      if (elapsed > 20 && !res.isBusy && res.imgs.length > existingImgs.length) {
        newAssets = res.imgs.filter(img => !existingImgs.includes(img.src));
        await page.waitForTimeout(4000);
        break;
      }
    }

    // Download variants
    console.log(`  Downloading ${newAssets.length} variants for ${item.label}...`);
    const fileList = [];
    const timestamp = Date.now();

    for (let v = 0; v < newAssets.length; v++) {
      const src = newAssets[v].src;
      let buffer;

      try {
        if (src.startsWith('blob:')) {
          const b64 = await page.evaluate(async (url) => {
            const res = await fetch(url);
            const blob = await res.blob();
            return new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => {
                const r = reader.result;
                resolve(r.includes(',') ? r.split(',')[1] : r);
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

        const filename = `GoogleFlow_${item.label}_16x9_v${v + 1}_${timestamp}.png`;
        const outPath = path.join(DOWNLOAD_DIR, filename);
        fs.writeFileSync(outPath, buffer);
        console.log(`  Saved: ${outPath} (${buffer.length} bytes)`);
        fileList.push(outPath);
      } catch (err) {
        console.warn(`  Download failed for variant ${v + 1}:`, err);
      }
    }

    generatedFiles[item.label] = fileList;
    await page.waitForTimeout(2000);
  }

  // Final project canvas screenshot
  const finalCanvas = path.join(DOWNLOAD_DIR, `GoogleFlow_AllThree_Samples_Canvas_${Date.now()}.png`);
  await page.screenshot({ path: finalCanvas });
  console.log(`\nSaved final canvas: ${finalCanvas}`);

  console.log('\nFINAL_RESULT:', JSON.stringify({
    success: true,
    samples: generatedFiles,
    canvas: finalCanvas
  }, null, 2));

  await browser.close();
}

run().catch(err => {
  console.error('Run failed:', err);
  process.exit(1);
});
