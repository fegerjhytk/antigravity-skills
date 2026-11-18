import { chromium } from 'playwright-core';

async function inspectAssets() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const page = browser.contexts()[0].pages().find(p => p.url().includes('flow.google.com/project'));
  
  const summary = await page.evaluate(() => {
    const images = Array.from(document.querySelectorAll('img')).map(i => ({
      src: i.src,
      w: i.naturalWidth || i.clientWidth,
      h: i.naturalHeight || i.clientHeight,
      alt: i.alt
    }));
    
    const divs = Array.from(document.querySelectorAll('div[style*="background"], div[data-asset], .asset-item, .card, [role="gridcell"]')).map(d => ({
      class: d.className,
      style: d.getAttribute('style') || '',
      text: d.innerText?.slice(0, 50)
    })).slice(0, 20);

    const text = document.body.innerText;
    return {
      images: images.filter(i => !i.src.includes('avatar') && !i.src.includes('favicon') && !i.src.includes('icon')),
      divs,
      bodyExcerpt: text.slice(0, 400)
    };
  });

  console.log('DOM Summary:', JSON.stringify(summary, null, 2));
  await browser.close();
}

inspectAssets().catch(console.error);
