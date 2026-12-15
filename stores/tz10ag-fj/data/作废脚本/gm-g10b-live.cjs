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
const TARGETS = [
  ['cam', 'https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera'],
  ['bm', 'https://glomyx.com/products/brightmas-smart-balcony-lights']
];
async function main() {
  const out = {};
  for (const [k, u] of TARGETS) {
    const cb = Date.now();
    const r = await get('https://r.jina.ai/' + u + '?cb=' + cb, { 'x-no-cache': 'true', 'Accept': 'text/plain' });
    const b = r.body;
    const cnt = re => (b.match(re) || []).length;
    out[k] = {
      status: r.status, len: b.length,
      price: { e2999: cnt(/€29,99|€29\.99/g), e15999: cnt(/€159,99/g), e3690: cnt(/€36,90|€36\.90/g), e14200: cnt(/€142,00/g), e13990: cnt(/€139,90/g) },
      old: { wishlist: cnt(/Add to Wishlist/gi), compare: cnt(/Add to Compare/gi), regular: cnt(/Regular price/gi), off: cnt(/% OFF/gi), i18n: cnt(/I18n Error/gi), alsobought: cnt(/People Also Bought/gi), addinfo: cnt(/Additional Information/gi), returnpol: cnt(/Return Policies/gi), breadcrumb: cnt(/Breadcrumb/gi) },
      desc: { keyfeatures: cnt(/Key features/gi), inthebox: cnt(/In the box/gi), battery: cnt(/Important battery note/gi), guide: cnt(/Accessory Guide/gi), faq: cnt(/FAQ/gi), care: cnt(/Customer care/gi), trust: cnt(/Free shipping on qualifying orders/gi), q1x1: cnt(/1x1m|1×1m/gi), e29: cnt(/€29/gi), designs100: cnt(/100s of Designs/gi) },
      srcBrand: { buvoraq: cnt(/buvoraq/gi), myshopline: cnt(/myshopline/gi), bdzuml: cnt(/bdzuml/gi) },
      sample: b.replace(/\s+/g, ' ').slice(0, 600)
    };
    fs.writeFileSync(`stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g10b-live-${k}.txt`, b);
    console.log('==', k, r.status, b.length, JSON.stringify({ price: out[k].price, old: out[k].old, desc: out[k].desc, srcBrand: out[k].srcBrand }));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g10b-live.json', JSON.stringify(out, null, 2));
}
main().catch(e => { console.error(e); process.exit(1); });
