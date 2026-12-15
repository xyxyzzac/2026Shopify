const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const store = 'tz10ag-fj.myshopify.com';
const v = '2025-07';
async function gql(query, variables) {
  const r = await fetch('https://' + store + '/admin/api/' + v + '/graphql.json', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (!j.data) throw new Error(JSON.stringify(j).slice(0, 900));
  return j.data;
}
function strip(s) { return s.replace(/^\s*\/\*[\s\S]*?\*\//, ''); }
async function filesOf(tid) {
  let cursor = null, out = [];
  for (let i = 0; i < 8; i++) {
    const d = await gql(`query($id: ID!, $c: String) { theme(id: $id) { files(first: 250, after: $c) { pageInfo { hasNextPage endCursor } nodes { filename } } } }`, { id: tid, c: cursor });
    out = out.concat(d.theme.files.nodes.map(x => x.filename));
    if (!d.theme.files.pageInfo.hasNextPage) break;
    cursor = d.theme.files.pageInfo.endCursor;
  }
  return out;
}
async function readFile(tid, name) {
  const t = await gql(`query($id: ID!, $f: [String!]) { theme(id: $id) { files(first: 1, filenames: $f) { nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`, { id: tid, f: [name] });
  const n = t.theme.files.nodes[0];
  return n && n.body ? n.body.content : '';
}
async function main() {
  const copy = 'gid://shopify/OnlineStoreTheme/189067198552';
  const main = 'gid://shopify/OnlineStoreTheme/189062381656';
  const cf = await filesOf(copy);
  console.log('COPY_HAS_1TO1CAM=' + cf.includes('templates/product.1to1-cam.json'));
  console.log('COPY_HAS_1TO1=' + cf.includes('templates/product.1to1.json'));

  for (const [label, tid, name] of [['COPY_CAM_TEMPLATE', copy, 'templates/product.1to1-cam.json'], ['COPY_1TO1', copy, 'templates/product.1to1.json'], ['MAIN_1TO1', main, 'templates/product.1to1.json']]) {
    const c = await readFile(tid, name);
    if (!c) { console.log(label + ' MISSING'); continue; }
    try {
      const j = JSON.parse(strip(c));
      const g = j.sections['main-product'].blocks['group_product_rjwCiM'];
      if (!g) { console.log(label + ' NO_GROUP order=' + JSON.stringify(j.sections['main-product'].block_order)); continue; }
      console.log(label + ' ORDER=' + JSON.stringify(g.block_order));
      const promo = g.blocks['custom_liquid_promoBar'];
      const ptxt = promo && promo.settings && promo.settings.liquid ? promo.settings.liquid.replace(/<[^>]+>/g, ' ') : '';
      console.log('   promo=' + ptxt.replace(/\s+/g, ' ').slice(0, 130));
    } catch (e) { console.log(label + ' PARSE_FAIL ' + e.message); }
  }

  const p = await gql(`query { products(first: 5, query: "handle:glomyx-4k-64mp-flip-screen-digital-camera OR handle:brightmas-smart-balcony-lights") { nodes { handle templateSuffix updatedAt } } }`);
  console.log('PRODUCTS=' + JSON.stringify(p.products.nodes.map(x => ({ h: x.handle, s: x.templateSuffix, u: x.updatedAt }))));
}
main().catch(e => { console.error('ERR ' + e.message); process.exit(1); });
