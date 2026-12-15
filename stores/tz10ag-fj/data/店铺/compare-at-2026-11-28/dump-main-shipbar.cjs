const fs = require('fs');
const path = require('path');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
const dir = path.join(root, 'stores/tz10ag-fj/data/店铺/compare-at-2026-11-28');
function strip(raw) { const i = raw.indexOf('{'); return i > 0 ? raw.slice(i) : raw; }
(async () => {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: `query { theme(id: "gid://shopify/OnlineStoreTheme/189061136472") { files(filenames: ["templates/product.json"]) { nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }` }) });
  const j = await r.json();
  const pj = j.data.theme.files.nodes[0].body.content;
  fs.writeFileSync(path.join(dir, 'main-189061136472-product.json'), pj, 'utf8');
  const parsed = JSON.parse(strip(pj));
  const sec = parsed.sections['main-product'];
  const g = sec.blocks['group_product_rjwCiM'];
  const ship = g.blocks['custom_liquid_WpKrUN'];
  const liquid = ship.settings.liquid;
  fs.writeFileSync(path.join(dir, 'main-shipbar-block-before.liquid'), liquid, 'utf8');
  console.log('blocks=' + Object.keys(g.blocks).length + ' order=' + g.block_order.length + ' ship_index=' + g.block_order.indexOf('custom_liquid_WpKrUN'));
  console.log('liquid_len=' + liquid.length + ' dollar_count=' + (liquid.match(/\$/g) || []).length);
  const lines = liquid.split('\n');
  lines.forEach((l, i) => { if (/free_shipping_threshold|amount_remaining|over \$|away from free/.test(l)) console.log('  L' + (i + 1) + ': ' + l); });
  // 全店其它文件里 $59
  const names = ['templates/index.json', 'templates/cart.json', 'sections/header-group.json', 'sections/footer-group.json'];
  const r2 = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: `query ($names: [String!]!) { theme(id: "gid://shopify/OnlineStoreTheme/189061136472") { files(filenames: $names) { nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`, variables: { names } }) });
  const j2 = await r2.json();
  for (const n of j2.data.theme.files.nodes) {
    const c = n.body.content || '';
    const hits = [];
    c.split('\n').forEach((l, i) => { if (/over \$59|\$59\b/.test(l)) hits.push((i + 1) + ': ' + l.trim().slice(0, 120)); });
    console.log(n.filename + ' len=' + c.length + ' $59_hits=' + hits.length);
    hits.slice(0, 5).forEach((h) => console.log('   ' + h));
  }
})();
