const fs = require('fs');
const path = require('path');
const dir = __dirname;
const j = JSON.parse(fs.readFileSync(path.join(dir, 'pdp.json'), 'utf8'));
const p = j.data.productByIdentifier;

// 1) description plain text
const html = p.descriptionHtml || '';
const text = html
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<[^>]+>/g, '\n')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/\n{2,}/g, '\n')
  .trim();
fs.writeFileSync(path.join(dir, 'description.txt'), text, 'utf8');
fs.writeFileSync(path.join(dir, 'description.html'), html, 'utf8');
console.log('desc_chars=' + html.length + ' text_lines=' + text.split('\n').length);

const kw = ['pack', 'polyester', 'cotton', 'wash', 'inch', 'cm', 'size', 'model', 'fleece', 'thick', 'weight', 'elastic', 'pocket', 'drawstring', 'warrant', 'return', 'ship', 'days'];
const low = text.toLowerCase();
for (const k of kw) {
  let i = -1;
  let n = 0;
  const hits = [];
  while ((i = low.indexOf(k, i + 1)) !== -1 && n < 3) {
    const s = Math.max(0, i - 60);
    hits.push(text.slice(s, i + k.length + 60).replace(/\n/g, ' ⏎ '));
    n++;
  }
  if (hits.length) console.log('[' + k + '] ' + hits.join(' // '));
}

// 2) storefront single GET
(async () => {
  const url = 'https://wardrobeclear.com/products/fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants';
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36', 'accept-language': 'en-US,en;q=0.9' } });
    const body = await r.text();
    console.log('STORE status=' + r.status + ' bytes=' + body.length);
    fs.writeFileSync(path.join(dir, 'storefront-pdp.html'), body, 'utf8');
    const probes = ['Selling fast', 'HURRY UP', 'SALE ENDS IN', 'free shipping', 'away from free shipping', 'Size chart', 'size-chart', 'viewers', 'adding to cart', 'items sold', 'Guaranteed Safe Checkout', 'Klarna', 'Review', 'review', 'Delivery:', 'business days', 'Return within'];
    for (const probe of probes) {
      const c = body.split(probe).length - 1;
      console.log('probe "' + probe + '" x' + c);
    }
  } catch (e) {
    console.log('STORE_ERR ' + e.message);
  }
})();
