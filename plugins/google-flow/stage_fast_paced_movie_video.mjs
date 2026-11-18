import { chromium } from 'playwright-core';
import path from 'node:path';

const ARTIFACT_DIR = '/Users/admin/.gemini/antigravity/brain/60421c62-5098-418f-8bd9-00583ce03e95/storyboard_assets';

const FAST_PACED_PROMPT = `Fast-paced cinematic blockbuster movie teaser. Rapid rhythmic tempo with dynamic speed-ramps and snap-zooms. 0-3s: Rapid low-angle whip-pan skimming rushing turquoise tide pools towards ancient stone rotunda. 3-6s: Kinetic tracking shot of explorer Kaelen Vance sprinting and wading through splashing water, brass lantern swinging violently with intense amber flare. 6-9s: Fast-snap macro push-in on interlocking bronze cogwheels suddenly slamming together with explosive underwater bubbles and electrical bioluminescence. 9-12s: Extreme close-up crash-zoom into Kaelen's intense eyes, teeth clenched, delivering with urgent gravelly intensity: "It's aligning after all this time! The ancient gears still remember their purpose!" 12-15s: Blinding flash as a massive celestial starlight vortex erupts through the dome, rapid crane rise revealing the crystalline relic hovering in shockwaves, concluding: "Now we find what they were hiding!" 24fps motion blur, high-octane theatrical action, photorealistic 35mm anamorphic.`;

async function run() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // If inside player, click arrow_back to return to prompt bar
  const backBtn = await page.$('button[aria-label="Go back"], button:has-text("arrow_back")');
  if (backBtn) {
    console.log('Returning to canvas prompt bar...');
    await backBtn.click();
    await page.waitForTimeout(1000);
  }

  // Clear prompt text while keeping ingredients
  const pm = await page.$('div.ProseMirror[contenteditable="true"]');
  if (pm) {
    await pm.click();
    await page.waitForTimeout(200);
    await page.keyboard.press('End');

    await page.evaluate((text) => {
      const pm = document.querySelector('.ProseMirror');
      const p = pm.querySelector('p') || pm;
      // Keep chips and append new fast-paced prompt
      const textNodes = Array.from(p.childNodes).filter(n => n.nodeType === Node.TEXT_NODE);
      textNodes.forEach(n => n.remove());
      p.appendChild(document.createTextNode(' ' + text));
    }, FAST_PACED_PROMPT);

    await page.waitForTimeout(800);
  }

  const status = await page.evaluate(() => {
    const pm = document.querySelector('.ProseMirror');
    const trigger = document.querySelector('button[aria-label="Settings trigger"]')?.innerText;
    const startBtn = document.querySelector('button[aria-label="Start generation"]');
    return {
      trigger,
      promptSnippet: pm ? pm.innerText.slice(0, 250) : '',
      startBtnDisabled: startBtn ? startBtn.disabled : null
    };
  });

  console.log('STAGED FAST-PACED MOVIE PROMPT STATE:', JSON.stringify(status, null, 2));

  const shotPath = path.join(ARTIFACT_DIR, 'GoogleFlow_FastPaced_Movie_Staged.png');
  await page.screenshot({ path: shotPath });
  console.log('Saved screenshot of staged fast-paced prompt to:', shotPath);

  await browser.close();
}

run().catch(console.error);
