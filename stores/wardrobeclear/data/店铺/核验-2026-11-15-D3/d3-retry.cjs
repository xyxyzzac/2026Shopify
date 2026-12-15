// D3 前台补抓：Shopify 429 冷却后慢速重试（5 分钟一次、单 URL 串行，最多 12 轮）
// CEO 2026-11-15 决定：90 秒一次只会让封禁续期，改成 5 分钟一次、一次抓 3 页。
const fs = require('fs');
const path = require('path');
const DIR = __dirname;
const HANDLES = {
  P1: 'corduroy-polo-collar-sweater-couple-autumn-and-winter-style-plus-velvet-thickened-simple-fashion-lamb-wool-coat-comfort-long-sleeve-clothes-vintage-streetwear-vacation-outfits',
  P2: 'men-s-cotton-blend-hoodie-long-sleeve-regular-fit-1',
  P3: '5-packoversized-unisex-vintage-heavyweight-cotton-t-shirts-2196492748344',
};
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function tryFetch(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': UA,
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Cache-Control': 'no-cache',
    },
    redirect: 'follow',
  });
  const html = await res.text();
  return { status: res.status, html, bytes: Buffer.byteLength(html) };
}

(async () => {
  const log = [];
  for (const [code, handle] of Object.entries(HANDLES)) {
    const url = `https://wardrobeclear.com/products/${handle}?country=US`;
    let ok = false;
    for (let attempt = 1; attempt <= 12; attempt++) {
      let r;
      try {
        r = await tryFetch(url);
      } catch (e) {
        log.push({ code, attempt, error: String(e.message).slice(0, 120), at: new Date().toISOString() });
        console.log(code, 'attempt', attempt, 'ERR', e.message.slice(0, 80));
        await sleep(300000);
        continue;
      }
      log.push({ code, attempt, status: r.status, bytes: r.bytes, at: new Date().toISOString() });
      console.log(code, 'attempt', attempt, 'status', r.status, 'bytes', r.bytes);
      fs.writeFileSync(path.join(DIR, `retry-${code}.html`), r.html);
      if (r.status === 200 && r.bytes > 20000) {
        ok = true;
        fs.writeFileSync(path.join(DIR, `page-${code}.html`), r.html);
        break;
      }
      await sleep(300000);
    }
    fs.writeFileSync(path.join(DIR, 'retry-log.json'), JSON.stringify({ updatedAt: new Date().toISOString(), ok, log }, null, 2));
    if (!ok) { console.log(code, 'gave up after 12 attempts'); break; }
    await sleep(60000);
  }
  console.log('done');
})();
