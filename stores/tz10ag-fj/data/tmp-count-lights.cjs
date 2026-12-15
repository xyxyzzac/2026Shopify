const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const store = 'tz10ag-fj.myshopify.com';
const version = '2025-07';

const q = `
query($cursor: String) {
  products(first: 100, after: $cursor) {
    pageInfo { hasNextPage endCursor }
    nodes { id title handle status productType tags totalInventory }
  }
}`;

async function main() {
  let cursor = null, all = [];
  for (let i = 0; i < 10; i++) {
    const r = await fetch('https://' + store + '/admin/api/' + version + '/graphql.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
      body: JSON.stringify({ query: q, variables: { cursor } }),
    });
    const j = await r.json();
    if (!j.data) { console.error(JSON.stringify(j).slice(0, 800)); process.exit(1); }
    all = all.concat(j.data.products.nodes);
    if (!j.data.products.pageInfo.hasNextPage) break;
    cursor = j.data.products.pageInfo.endCursor;
  }
  fs.writeFileSync('stores/tz10ag-fj/data/tmp-products-all.json', JSON.stringify(all, null, 1));
  const re = /light|lamp|led\b|projector|glow|strip|string|curtain|spotlight|fairy|neon|bulb/i;
  const hit = all.filter(p => re.test(p.title) || re.test(p.productType || '') || (p.tags || []).some(t => re.test(t)));
  console.log('total_products=' + all.length);
  for (const st of ['ACTIVE', 'DRAFT', 'ARCHIVED']) {
    const s = all.filter(p => p.status === st);
    const h = hit.filter(p => p.status === st);
    console.log(st + ' total=' + s.length + ' lighting=' + h.length);
  }
  console.log('--- lighting products ---');
  hit.forEach((p, i) => console.log((i + 1) + '\t' + p.status + '\t' + p.title + '\t[' + (p.productType || '-') + ']\tinv=' + p.totalInventory + '\t' + p.handle));
  const others = all.filter(p => !hit.includes(p));
  console.log('--- non-lighting titles ---');
  others.forEach((p, i) => console.log((i + 1) + '\t' + p.status + '\t' + p.title));
}
main().catch(e => { console.error('ERR', e.message); process.exit(1); });
