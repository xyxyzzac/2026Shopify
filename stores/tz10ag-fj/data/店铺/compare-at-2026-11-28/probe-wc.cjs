// 控制组：找 WardrobeClear 里有 compareAtPrice 的商品，供前台对照
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-10/graphql.json';
const Q = `query { products(first: 60) { nodes { id handle title variants(first: 3) { nodes { price compareAtPrice } } } } }`;

(async () => {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: Q }) });
  const j = await r.json();
  if (j.errors) { console.log('ERR ' + JSON.stringify(j.errors).slice(0, 300)); return; }
  const rows = [];
  for (const p of j.data.products.nodes) {
    const vs = p.variants.nodes;
    const ca = vs.filter((v) => v.compareAtPrice && Number(v.compareAtPrice) > 0);
    if (ca.length) rows.push({ handle: p.handle, title: p.title.slice(0, 60), n: ca.length, sample: [vs[0].price, vs[0].compareAtPrice] });
  }
  console.log('products_with_compare_at=' + rows.length + ' / ' + j.data.products.nodes.length);
  rows.slice(0, 6).forEach((x) => console.log('  ' + x.handle + ' | ' + x.n + ' variants | price/compare ' + x.sample.join(' / ')));
  fs.writeFileSync(path.join(__dirname, 'wc-compare-at.json'), JSON.stringify(rows, null, 1), 'utf8');
})();
