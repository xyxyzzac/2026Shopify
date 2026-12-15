const fs = require('fs');
const path = require('path');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
const MAIN = 'gid://shopify/OnlineStoreTheme/189061365848';
const outDir = path.join(root, 'stores/tz10ag-fj/data/店铺/pdp-1to1-2026-11-28');
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  const j = await r.json();
  if (j.errors) console.error('GQL ' + JSON.stringify(j.errors).slice(0, 300));
  return j;
}
const names = ['templates/product.1to1.json', 'sections/main-product.liquid', 'blocks/_product-price.liquid', 'blocks/_product-medias.liquid', 'snippets/price.liquid'];
(async () => {
  const j = await gql(`query ($id: ID!, $names: [String!]!) { theme(id: $id) { files(filenames: $names) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`, { id: MAIN, names });
  const dir = path.join(outDir, 'main-189061365848');
  fs.mkdirSync(dir, { recursive: true });
  for (const n of j.data.theme.files.nodes) {
    const safe = n.filename.replace(/\//g, '__');
    fs.writeFileSync(path.join(dir, safe), n.body.content || '', 'utf8');
    console.log(n.filename + ' size=' + n.size + ' checksum=' + n.checksum + ' bytes=' + Buffer.byteLength(n.body.content || '', 'utf8'));
  }
  const pj = JSON.parse((j.data.theme.files.nodes.find((x) => x.filename === 'templates/product.1to1.json').body.content || '{}').replace(/^\/\*[\s\S]*?\*\/\s*/, ''));
  const sec = pj.sections || {};
  console.log('\n=== product.1to1.json sections: ' + JSON.stringify(Object.keys(sec)));
  for (const k of Object.keys(sec)) {
    console.log(' section ' + k + ' type=' + sec[k].type + ' blocks=' + JSON.stringify(Object.keys(sec[k].blocks || {})));
  }
  const mp = sec['main-product'];
  if (mp && mp.blocks) {
    for (const k of Object.keys(mp.blocks)) {
      console.log('  block ' + k + ' type=' + mp.blocks[k].type + ' static=' + !!mp.blocks[k].static + ' settings=' + JSON.stringify(mp.blocks[k].settings).slice(0, 300));
    }
    console.log('  block_order=' + JSON.stringify(mp.block_order));
  }
})();
