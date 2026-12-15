// 抓 Glomyx 相机品前台 HTML（单次 GET，不重试），检查 compare-at 的实际渲染与变体 JSON
const fs = require('fs');
const path = require('path');
const out = path.join(__dirname, 'live');
const url = 'https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera';

async function main() {
  fs.mkdirSync(out, { recursive: true });
  const r = await fetch(url + '?currency=EUR', { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36', 'accept-language': 'en' }, redirect: 'follow' });
  const html = await r.text();
  fs.writeFileSync(path.join(out, 'pdp.html'), html, 'utf8');
  console.log('HTTP ' + r.status + ' bytes=' + Buffer.byteLength(html) + ' final=' + r.url);

  const idx = [...html.matchAll(/hdt-compare-at-price/g)].map((m) => m.index);
  console.log('hdt-compare-at-price occurrences=' + idx.length);
  for (const i of idx.slice(0, 8)) {
    console.log('  --- ctx: ' + html.slice(Math.max(0, i - 260), i + 320).replace(/\s+/g, ' '));
  }

  const vm = html.match(/<script[^>]*type="application\/json"[^>]*id="[^"]*variant[^"]*"[^>]*>([\s\S]*?)<\/script>/i);
  const pm = html.match(/"compare_at_price"\s*:\s*(\d+|null)/g);
  console.log('compare_at_price in HTML: ' + (pm ? pm.slice(0, 6).join(', ') : 'NONE'));
  const prices = html.match(/"price"\s*:\s*\d+/g);
  console.log('price fields: ' + (prices ? prices.slice(0, 6).join(', ') : 'NONE'));

  const saleBlock = html.slice(html.indexOf('hdt-price__sale'), html.indexOf('hdt-price__sale') + 900);
  if (saleBlock) console.log('\n[hdt-price__sale block]\n' + saleBlock.replace(/\s+/g, ' ').slice(0, 900));
  const cm = html.match(/<hdt-compare-at-price[^>]*>[^<]*<[^>]*>[^<]*<span class="hdt-money">([^<]*)<\/span>/);
  console.log('\nparsed compare-at money=' + (cm ? JSON.stringify(cm[1]) : 'NOT PARSED'));
}
main().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
