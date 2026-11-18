import { chromium } from 'playwright-core';

async function checkProjectState() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  
  // Take screenshot
  await page.screenshot({ path: '/Users/admin/Downloads/current_flow_video_screen.png' });

  const info = await page.evaluate(() => {
    const text = document.body.innerText;
    const videos = Array.from(document.querySelectorAll('video')).map(v => ({
      src: v.src,
      currentSrc: v.currentSrc
    }));
    const imgs = Array.from(document.querySelectorAll('img')).map(i => ({
      src: i.src,
      alt: i.alt,
      w: i.naturalWidth,
      h: i.naturalHeight
    })).filter(i => !i.src.includes('avatar') && !i.src.includes('favicon'));

    return {
      textExcerpt: text.slice(0, 300),
      videos,
      imgs
    };
  });

  console.log('Project state:', JSON.stringify(info, null, 2));
  await browser.close();
}

checkProjectState().catch(console.error);
