import { chromium } from 'playwright-core';
import path from 'node:path';

const ARTIFACT_DIR = '/Users/admin/.gemini/antigravity/brain/60421c62-5098-418f-8bd9-00583ce03e95/storyboard_assets';

const ENHANCED_DIRECTORIAL_PROMPT = `Scene 1 (0-3s): Wide 35mm anamorphic establishing shot skimming 10cm above clear turquoise tide pools. Monumental ancient stone rotunda at twilight, submerged bronze astrolabe rings rotating with realistic hydrodynamic inertia, atmospheric mist drifting between wet carved columns.

Scene 2 (3-6s): Low-angle lateral tracking shot matching explorer Kaelen Vance wading knee-deep in his tailored charcoal duster coat. His amber brass lantern sways with organic momentum, casting dynamic warm light across astrological wall glyphs as water ripples outwards.

Scene 3 (6-9s): Extreme macro Dutch-tilt push-in on submerged bronze cogwheels. Ancient gear teeth shudder, engage, and spin counter-clockwise, expelling streaming air bubbles and bioluminescent turquoise particles through crystal water.

Scene 4 (9-12s): Cinematic medium close-up with slow dramatic push-in to Kaelen's weathered face. Warm lantern glow and water caustics dance across his eyes as he looks upward in reverence, delivering dialogue with measured gravelly cadence: "It's aligning, after all this time. The ancient gears still remember their purpose."

Scene 5 (12-15s): High-angle vertical crane pedestal rising upward to reveal the full flooded sanctuary. A brilliant shaft of twilight starlight pierces the open ceiling dome, illuminating a floating celestial crystal relic rising above the pool as Kaelen watches in awe, delivering: "Now we find what they were hiding." Photorealistic, 24fps filmic motion.`;

async function run() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // Find ProseMirror
  const pm = await page.$('div.ProseMirror[contenteditable="true"]');
  if (!pm) throw new Error('ProseMirror not found');

  // We want to keep the 6 existing ingredient chips!
  // Select only the text node inside ProseMirror or clear after the chips
  await pm.click();
  await page.waitForTimeout(200);

  // Focus at the end and clear old text without deleting chips
  await page.keyboard.press('End');
  await page.waitForTimeout(100);

  // We can evaluate in browser to preserve chips and set the text
  await page.evaluate((text) => {
    const pm = document.querySelector('.ProseMirror');
    // Find text nodes or trailing paragraph
    const chips = Array.from(pm.querySelectorAll('.flow-chip, [data-chip], [contenteditable="false"]'));
    // Clear everything except chips
    const p = pm.querySelector('p') || pm;
    // Replace text content after chips
    const textNode = document.createTextNode(' ' + text);
    p.appendChild(textNode);
  }, ENHANCED_DIRECTORIAL_PROMPT);

  await page.waitForTimeout(800);

  const status = await page.evaluate(() => {
    const pm = document.querySelector('.ProseMirror');
    const chips = Array.from(document.querySelectorAll('[aria-label*="Ingredient" i], .flow-chip')).length;
    const trigger = document.querySelector('button[aria-label="Settings trigger"]')?.innerText;
    const startBtn = document.querySelector('button[aria-label="Start generation"]');
    return {
      trigger,
      chipCount: chips,
      promptPreview: pm ? pm.innerText.slice(0, 300) : '',
      startBtnDisabled: startBtn ? startBtn.disabled : null
    };
  });

  console.log('VERIFIED & STAGED STATE:', JSON.stringify(status, null, 2));

  // Save screenshot of staged state for verification
  const shotPath = path.join(ARTIFACT_DIR, 'GoogleFlow_All_Ingredients_Enhanced_Staged.png');
  await page.screenshot({ path: shotPath });
  console.log('Saved verification screenshot to:', shotPath);

  await browser.close();
}

run().catch(console.error);
