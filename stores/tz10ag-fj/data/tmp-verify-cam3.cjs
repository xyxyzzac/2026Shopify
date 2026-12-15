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
function stripComments(s) {
  return s.replace(/^\s*\/\*[\s\S]*?\*\//, '');
}
async function main() {
  const tid = 'gid://shopify/OnlineStoreTheme/189067198552';
  const t = await gql(`query($id: ID!) { theme(id: $id) { files(first: 1, filenames: ["templates/product.1to1-cam.json"]) { nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`, { id: tid });
  const body = t.theme.files.nodes[0].body.content;
  fs.writeFileSync('stores/tz10ag-fj/data/tmp-cam-template-v2.json', body, 'utf8');
  const j = JSON.parse(stripComments(body));
  const sec = j.sections['main-product'];
  console.log('ORDER=' + JSON.stringify(sec.block_order));
  const g = sec.blocks['group_product_rjwCiM'];
  console.log('GROUP_ORDER=' + JSON.stringify(g.block_order));
  for (const k of g.block_order) {
    const b = g.blocks[k];
    const liq = b.settings && b.settings.liquid ? b.settings.liquid : '';
    console.log('--- ' + k + ' type=' + b.type + ' len=' + liq.length);
    console.log(liq.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 420));
  }
  const p = await gql(`query { products(first: 3, query: "handle:glomyx-4k-64mp-flip-screen-digital-camera") { nodes { descriptionHtml templateSuffix } } }`);
  const d = p.products.nodes[0].descriptionHtml;
  console.log('DESC_LEN=' + d.length + ' SUFFIX=' + p.products.nodes[0].templateSuffix);
  const tails = ['Shipping & Returns', 'Secure payment', 'buvoraq'];
  for (const x of tails) console.log('HIT ' + JSON.stringify(x) + '=' + (d.match(new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')) || []).length);
}
main().catch(e => { console.error('ERR ' + e.message); process.exit(1); });
