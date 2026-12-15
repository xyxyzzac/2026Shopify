// Read-only: search products by title keyword, print handle/status/price/mediaCount
const fs = require('fs');
const path = require('path');
const W = String.raw`C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28\_work`;
const store = JSON.parse(fs.readFileSync(String.raw`C:\Users\zachary.liu\Desktop\6\2026shopify\.tools\secrets\store-token-eu.json`, 'utf8'));
const token = store.access_token;
const url = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';

const q = (query, variables) => fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
  body: JSON.stringify({ query, variables }),
}).then(r => r.json());

(async () => {
  const query = `query($q:String!){ products(first:50, query:$q){ nodes{ handle title status totalInventory mediaCount{count} priceRangeV2{minVariantPrice{amount currencyCode}} vendor } } }`;
  for (const kw of ['motor', 'scent', 'Jovrel', 'Glomyx', 'humid']) {
    const r = await q(query, { q: kw });
    if (r.errors) { console.log('ERR', kw, JSON.stringify(r.errors).slice(0, 300)); continue; }
    console.log('--- kw=' + kw, r.data.products.nodes.length);
    for (const n of r.data.products.nodes) {
      console.log(`  ${n.handle} | ${n.status} | media=${n.mediaCount} | ${n.priceRangeV2.minVariantPrice.amount} ${n.priceRangeV2.minVariantPrice.currencyCode} | ${n.title}`);
    }
  }
})();
