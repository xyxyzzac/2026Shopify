const fs = require('fs');
const path = require('path');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
const THEME = 'gid://shopify/OnlineStoreTheme/188964012120';
const dir = path.join(root, 'stores/tz10ag-fj/data/店铺/compare-at-2026-11-28');
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  return r.json();
}
const Q = `query ($id: ID!, $names: [String!]!) { theme(id: $id) { files(filenames: $names) { nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`;
(async () => {
  const names = ['templates/product.json', 'templates/index.json', 'sections/main-product.liquid', 'config/settings_data.json'];
  const r = await gql(Q, { id: THEME, names });
  const out = {};
  for (const n of (r.data.theme.files.nodes || [])) {
    const c = n.body && n.body.content ? n.body.content : '';
    out[n.filename] = c;
    fs.writeFileSync(path.join(dir, 'live-' + n.filename.replace(/\//g, '__')), c, 'utf8');
    const hits = [];
    c.split('\n').forEach((line, i) => {
      if (/free shipping|Free Shipping|59\b|59,00|\$59|€59|amount_remaining/.test(line)) hits.push((i + 1) + ': ' + line.trim().slice(0, 200));
    });
    console.log('--- ' + n.filename + ' lines=' + c.split('\n').length + ' hits=' + hits.length);
    hits.slice(0, 12).forEach((h) => console.log('   ' + h));
  }
})();
