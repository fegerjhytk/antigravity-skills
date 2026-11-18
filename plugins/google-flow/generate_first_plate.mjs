import { chromium } from 'playwright-core';

async function generateFirstPlate() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  await page.bringToFront();

  // If inside scene editor, click arrow_back to return to project main
  const backBtn = await page.$('button[aria-label="Go back"]');
  if (backBtn) {
    console.log('Clicking Go back to return to main project canvas...');
    await backBtn.click();
    await page.waitForTimeout(1500);
  }

  // Go to Scenes panel
  const scenesBtn = await page.$('button:has-text("Scenes")');
  if (scenesBtn) {
    await scenesBtn.click();
    await page.waitForTimeout(1000);
  }

  // Focus prompt bar
  const promptBar = await page.$('.ProseMirror');
  if (promptBar) {
    await promptBar.click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Meta+A');
    await page.keyboard.press('Backspace');

    const shot1Prompt = 'Cinematic establishing wide shot of a sunken ancient stone observatorium at twilight, partially submerged in crystal-clear turquoise seawater, monumental carved stone rotunda, colossal brass astrolabe spheres and ancient celestial gears glowing beneath the water, atmospheric mist rising, amber lantern light reflecting on wet pillars, photorealistic 35mm anamorphic, volumetric twilight rays.';
    console.log('Typing Shot 1 environment prompt...');
    await page.keyboard.insertText(shot1Prompt);
    await page.waitForTimeout(1000);

    const startBtn = await page.$('button[aria-label="Start generation"]');
    if (startBtn && !(await startBtn.isDisabled())) {
      console.log('Triggering generation for Shot 1 environment plate...');
      await startBtn.click();
      console.log('Generation started successfully!');
    }
  }

  await browser.close();
}

generateFirstPlate().catch(console.error);
