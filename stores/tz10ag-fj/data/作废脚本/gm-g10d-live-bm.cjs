const fs = require('fs');
const https = require('https');
function get(url, headers) {
  return new Promise((res, rej) => {
    https.get(url, { headers }, r => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.resume(); return res(get(new URL(r.headers.location, url).href, headers)); }
      let d = ''; r.setEncoding('utf8'); r.on('data', c => d += c); r.on('end', () => res({ status: r.statusCode, body: d }));
    }).on('error', rej);
  });
}
async function main() {
  const u = 'https://glomyx.com/products/brightmas-smart-balcony-lights';
  const r = await get('https://r.jina.ai/' + u + '?cb=' + Date.now(), { 'x-no-cache': 'true', Accept: 'text/markdown' });
  const b = r.body;
  fs.writeFileSync('stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g10d-live-bm.md', b);
  const c = re => (b.match(re) || []).length;
  console.log('status', r.status, 'len', b.length);
  console.log(JSON.stringify({
    twoDays: c(/within 2 business days/gi), threeDays: c(/within 3 business days/gi),
    ten17: c(/10–17 business days/gi), upTo7: c(/up to 7 business days/gi),
    nine13: c(/9–13/gi), nine14: c(/9–14/gi), fifteen30: c(/15–30/gi), three5: c(/3–5 business days/gi),
    designs100: c(/100s of Designs/gi), morebasic: c(/More than basic lights/gi), hundreds: c(/Hundreds of individually controlled LEDs/gi),
    wishlist: c(/Add to Wishlist/gi), regular: c(/Regular price/gi), i18n: c(/I18n Error/gi),
    e2999: c(/€29,99/gi), e15999: c(/€159,99/gi), support: c(/support@glomyx\.com/gi), emma: c(/Emma/gi), lucas: c(/Lucas/gi)
  }));
}
main().catch(e => { console.error(e); process.exit(1); });
