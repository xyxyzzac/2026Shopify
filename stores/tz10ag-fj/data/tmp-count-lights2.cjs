const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const store = 'tz10ag-fj.myshopify.com';
const version = '2025-07';

const q = `
query($cursor: String) {
  products(first: 100, after: $cursor) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id title handle status tags
      featuredImage { url }
      priceRangeV2 { minVariantPrice { amount currencyCode } }
      variants(first: 1) { nodes { sku } }
    }
  }
}`;

const INC = /light|lamp|led\b|projector|glow|strip|string|curtain|fairy|neon|bulb/i;
const EXC = /lightweight|shower head|dance mat|air fryer|purifier|diaper|push-up bra|fishing rod|sword|broom|inflatable|car seat|baby|humidifier/i;

async function main() {
  let cursor = null, all = [];
  for (let i = 0; i < 10; i++) {
    const r = await fetch('https://' + store + '/admin/api/' + version + '/graphql.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
      body: JSON.stringify({ query: q, variables: { cursor } }),
    });
    const j = await r.json();
    if (!j.data) { console.error(JSON.stringify(j).slice(0, 600)); process.exit(1); }
    all = all.concat(j.data.products.nodes);
    if (!j.data.products.pageInfo.hasNextPage) break;
    cursor = j.data.products.pageInfo.endCursor;
  }
  const hit = all.filter(p => INC.test(p.title) && !EXC.test(p.title));
  hit.sort((a, b) => a.title.localeCompare(b.title));
  console.log('ACTIVE_TOTAL=' + all.filter(p => p.status === 'ACTIVE').length);
  console.log('LIGHTING_LISTINGS=' + hit.length);
  const byImg = new Map();
  for (const p of hit) {
    const k = (p.featuredImage && p.featuredImage.url ? p.featuredImage.url.split('?')[0] : 'NOIMG_' + p.handle);
    if (!byImg.has(k)) byImg.set(k, []);
    byImg.get(k).push(p);
  }
  console.log('DISTINCT_MAIN_IMAGES=' + byImg.size);
  let i = 0;
  for (const [k, ps] of byImg) {
    i++;
    console.log('\n[' + i + '] ' + ps[0].title + '  (' + ps[0].priceRangeV2.minVariantPrice.amount + ' ' + ps[0].priceRangeV2.minVariantPrice.currencyCode + ')  listings=' + ps.length);
    console.log('    img=' + k.split('/').pop());
    ps.forEach(p => console.log('    - ' + p.status + ' ' + p.handle + ' | ' + p.title + ' | sku=' + ((p.variants.nodes[0] && p.variants.nodes[0].sku) || '-')));
  }
}
main().catch(e => { console.error('ERR', e.message); process.exit(1); });
