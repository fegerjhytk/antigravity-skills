import { chromium } from 'playwright-core';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';

const DOWNLOAD_DIR = '/Users/admin/Downloads';

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (res) => {
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => reject(err));
    });
  });
}

const plates = [
  {
    shot: 2,
    filename: 'Sunken_Observatorium_Shot2_Kaelen_Wading_16x9.png',
    prompt: 'Medium cinematic 16:9 tracking shot of explorer Kaelen Vance wading knee-deep through clear turquoise tidal pool in ancient sunken stone observatorium, holding a warm glowing brass lantern high, charcoal canvas duster coat, inspecting mysterious carved astrological glyphs on wet columns, photorealistic 35mm anamorphic, atmospheric mist.'
  },
  {
    shot: 3,
    filename: 'Sunken_Observatorium_Shot3_Macro_Gears_16x9.png',
    prompt: 'Macro close-up 16:9 shot of colossal submerged bronze astronomical cogwheels and astrolabe gears interlocking underwater, covered in barnacles and glowing turquoise algae, tiny air bubbles streaming up as the ancient brass mechanisms begin to turn, theatrical lighting, photorealistic 8k.'
  },
  {
    shot: 4,
    filename: 'Sunken_Observatorium_Shot4_Kaelen_Dialogue_16x9.png',
    prompt: 'Cinematic 16:9 medium close-up of explorer Kaelen Vance looking upward in awe, amber lantern glow illuminating his weathered rugged facial features, turquoise water caustics reflecting across his eyes and coat collar, ancient carved pillars blurred in background, photorealistic portrait.'
  },
  {
    shot: 5,
    filename: 'Sunken_Observatorium_Shot5_Relic_Revealed_16x9.png',
    prompt: 'High-angle wide 16:9 crane shot looking down into the sunken stone rotunda, a brilliant shaft of starlight pierces through the open ceiling dome, illuminating a glowing celestial crystal relic hovering above the turquoise water pool as Kaelen Vance watches below, epic cinematic climax, photorealistic.'
  }
];

async function run() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  for (const plate of plates) {
    console.log(`\n--- Starting Shot ${plate.shot} Generation ---`);
    const pm = await page.$('.ProseMirror');
    if (!pm) {
      console.error('ProseMirror not found!');
      break;
    }

    await pm.click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Meta+A');
    await page.keyboard.press('Backspace');
    await page.waitForTimeout(100);

    console.log(`Typing prompt for Shot ${plate.shot}...`);
    await page.keyboard.insertText(plate.prompt);
    await page.waitForTimeout(800);

    const startBtn = await page.$('button[aria-label="Start generation"], button:has-text("arrow_forward")');
    if (startBtn && !(await startBtn.isDisabled())) {
      console.log(`Clicking Start generation for Shot ${plate.shot}...`);
      await startBtn.click();

      // Wait for generation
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

        console.log(`[Shot ${plate.shot} - ${elapsed}s] Rendering: ${status.percent || (status.busy ? 'busy' : 'idle')}...`);

        if (elapsed > 10 && !status.busy) {
          console.log(`Shot ${plate.shot} generation complete!`);
          await page.waitForTimeout(4000);
          break;
        }
      }

      // Grab newest image
      const newestUrl = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll('img'))
          .map(i => i.src)
          .filter(src => src && src.includes('flow-content.google/image'));
        return imgs[0] || null;
      });

      if (newestUrl) {
        const dest = path.join(DOWNLOAD_DIR, plate.filename);
        console.log(`Downloading Shot ${plate.shot} image from:`, newestUrl.slice(0, 60), 'to', dest);
        try {
          await downloadFile(newestUrl, dest);
          console.log(`Saved Shot ${plate.shot} to ${dest} (${fs.statSync(dest).size} bytes)`);
        } catch (e) {
          console.error(`Download error for Shot ${plate.shot}:`, e.message);
        }
      }
    } else {
      console.log(`Start button disabled for Shot ${plate.shot}!`);
    }
  }

  await page.screenshot({ path: path.join(DOWNLOAD_DIR, 'GoogleFlow_All_5_Plates_Generated.png') });
  console.log('\nAll scene plates completed and canvas screenshot saved!');
  await browser.close();
}

run().catch(console.error);
