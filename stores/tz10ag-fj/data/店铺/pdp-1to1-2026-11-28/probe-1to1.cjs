const fs = require('fs');
const path = require('path');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
const outDir = path.join(root, 'stores/tz10ag-fj/data/店铺/pdp-1to1-2026-11-28');
fs.mkdirSync(outDir, { recursive: true });
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  const j = await r.json();
  if (j.errors) console.error('GQL ' + JSON.stringify(j.errors).slice(0, 300));
  return j;
}
const HANDLES = ['brightmas-smart-balcony-lights', 'glomyx-4k-64mp-flip-screen-digital-camera'];
(async () => {
  const q = `query ($q1: String!) { products(first: 5, query: $q1) { nodes {
    id handle title status templateSuffix publishedAt updatedAt descriptionHtml
    variants(first: 50) { nodes { id title sku price compareAtPrice inventoryQuantity availableForSale inventoryPolicy selectedOptions { name value } } }
    media(first: 30) { nodes { id mediaContentType } }
  } } }`;
  const res = [];
  for (const h of HANDLES) {
    const j = await gql(q, { q1: 'handle:' + h });
    const nodes = (j.data && j.data.products && j.data.products.nodes) || [];
    const p = nodes.find((x) => x.handle === h) || nodes[0];
    if (!p) { console.log('NOT FOUND: ' + h); continue; }
    const v = p.variants.nodes;
    console.log('=== ' + p.handle);
    console.log('  id=' + p.id.split('/').pop() + ' status=' + p.status + ' templateSuffix=' + p.templateSuffix + ' updatedAt=' + p.updatedAt);
    console.log('  variants=' + v.length + ' descLen=' + (p.descriptionHtml || '').length + ' media=' + p.media.nodes.length);
    for (const x of v) console.log('   - ' + x.title + ' | sku=' + x.sku + ' | ' + x.price + ' | ca=' + x.compareAtPrice + ' | qty=' + x.inventoryQuantity + ' | avail=' + x.availableForSale);
    res.push(p);
  }
  fs.writeFileSync(path.join(outDir, 'products.json'), JSON.stringify(res, null, 1), 'utf8');

  const t = await gql(`query { themes(first: 20) { nodes { id name role updatedAt } } }`);
  const nodes = t.data.themes.nodes;
  const main = nodes.find((x) => x.role === 'MAIN');
  console.log('MAIN=' + main.id.split('/').pop() + ' ' + main.name);
  let after = null, files = [], page = 0;
  while (page < 20) {
    const j = await gql(`query ($id: ID!, $after: String) { theme(id: $id) { files(first: 250, after: $after) { pageInfo { hasNextPage endCursor } nodes { filename } } } }`, { id: main.id, after });
    const f = j.data.theme.files;
    files = files.concat(f.nodes.map((x) => x.filename));
    if (!f.pageInfo.hasNextPage) break;
    after = f.pageInfo.endCursor; page++;
  }
  console.log('MAIN files=' + files.length);
  console.log('templates/product*: ' + JSON.stringify(files.filter((f) => /^templates\/product/.test(f))));
  console.log('sections with product: ' + JSON.stringify(files.filter((f) => /product/.test(f)).slice(0, 40)));
  fs.writeFileSync(path.join(outDir, 'main-theme-files.json'), JSON.stringify(files, null, 1), 'utf8');
})();
