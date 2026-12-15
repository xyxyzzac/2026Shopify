const fs = require('fs');
const https = require('https');
function get(url, headers) {
  return new Promise((res, rej) => {
    https.get(url, { headers }, r => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.resume(); return res(get(r.headers.location.startsWith('http') ? r.headers.location : new URL(r.headers.location, url).href, headers)); }
      let d = ''; r.setEncoding('utf8'); r.on('data', c => d += c); r.on('end', () => res({ status: r.statusCode, body: d }));
    }).on('error', rej);
  });
}
const U = 'https://bdzuml.com/products/brightmas-smart-balcony-lights';
async function main() {
  const r = await get('https://r.jina.ai/' + U + '?cb=' + Date.now(), { 'x-no-cache': 'true', Accept: 'text/markdown' });
  console.log('status', r.status, 'len', r.body.length);
  const p = 'stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/src-bm-markdown.md';
  fs.writeFileSync(p, r.body);
  const b = r.body;
  const cnt = re => (b.match(re) || []).length;
  console.log(JSON.stringify({
    h1: cnt(/^# /gm), h2: cnt(/^## /gm), h3: cnt(/^### /gm), faq: cnt(/FAQ/gi), table: cnt(/\|---/g),
    designs100: cnt(/100s of Designs/gi), morebasic: cnt(/More than basic lights/gi), hundreds: cnt(/Hundreds of individually controlled LEDs/gi),
    e2999: cnt(/29\.99|29,99/g), e15999: cnt(/159\.99|159,99/g), imgs: cnt(/!\[/g), price: cnt(/Price|price/g),
    shipping: cnt(/Shipping/gi), returns: cnt(/Returns/gi), care: cnt(/Customer care/gi), trust: cnt(/Free shipping/gi), qty: cnt(/Quantity/gi), atc: cnt(/Add to cart|Buy it now/gi)
  }));
  // headings
  const heads = b.split(/\r?\n/).filter(l => /^#{1,4} |^\*\*[^*]{2,60}\*\*$/.test(l)).slice(0, 60);
  fs.writeFileSync('stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/src-bm-headings.txt', heads.join('\n'));
  console.log(heads.join('\n'));
}
main().catch(e => { console.error(e); process.exit(1); });
