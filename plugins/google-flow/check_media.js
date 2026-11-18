import { chromium } from 'playwright-core';

async function checkMediaElements() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  
  const media = await page.evaluate(() => {
    const videos = Array.from(document.querySelectorAll('video')).map(v => ({
      src: v.src,
      currentSrc: v.currentSrc,
      sources: Array.from(v.querySelectorAll('source')).map(s => s.src)
    }));

    const downloadButtons = Array.from(document.querySelectorAll('button, a')).filter(el => {
      const text = (el.innerText || '').toLowerCase();
      const aria = (el.getAttribute('aria-label') || '').toLowerCase();
      return text.includes('download') || aria.includes('download') || text.includes('get_app');
    }).map(el => ({
      tag: el.tagName,
      text: el.innerText.trim(),
      aria: el.getAttribute('aria-label') || '',
      href: el.getAttribute('href') || ''
    }));

    return { videos, downloadButtons };
  });

  console.log('Media details:', JSON.stringify(media, null, 2));
  await browser.close();
}

checkMediaElements().catch(console.error);
