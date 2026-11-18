import { chromium } from 'playwright-core';

async function checkPopover() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  
  // Click settings trigger to ensure popover is open
  const trigger = await page.$('button[aria-label="Settings trigger"]');
  console.log('Trigger found:', !!trigger);
  if (trigger) {
    const text = await trigger.innerText();
    console.log('Current trigger text:', text);
  }

  // Check if Image button is visible in popover
  let imgTab = await page.$('button:has-text("Image"), [role="tab"]:has-text("Image")');
  if (!imgTab || !(await imgTab.isVisible().catch(() => false))) {
    console.log('Opening settings popover...');
    await trigger.click();
    await page.waitForTimeout(500);
    imgTab = await page.$('button:has-text("Image"), [role="tab"]:has-text("Image")');
  }

  console.log('Image tab visible in popover:', !!imgTab);
  if (imgTab) {
    await imgTab.click();
    console.log('Clicked Image tab!');
    await page.waitForTimeout(300);

    // Select 16:9
    const ratio169 = await page.$('button:has-text("16:9"), [role="button"]:has-text("16:9")');
    if (ratio169) {
      await ratio169.click();
      console.log('Clicked 16:9 aspect ratio!');
      await page.waitForTimeout(200);
    }

    // Select x4
    const countX4 = await page.$('button:text-is("x4"), [role="button"]:text-is("x4")');
    if (countX4) {
      await countX4.click();
      console.log('Clicked x4 variants!');
      await page.waitForTimeout(200);
    }
  }

  // Close popover by pressing Escape
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // Check trigger text again
  const updatedTrigger = await page.$('button[aria-label="Settings trigger"]');
  if (updatedTrigger) {
    console.log('Updated trigger text:', await updatedTrigger.innerText());
  }

  await browser.close();
}

checkPopover().catch(console.error);
