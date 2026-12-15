const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json';
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}
async function main() {
  const d = await gql(`{themes(first:20){edges{node{id name role updatedAt}}}}`);
  for (const e of d.themes.edges) console.log(e.node.id, e.node.role, e.node.name, e.node.updatedAt);
  const tid = 'gid://shopify/OnlineStoreTheme/189067198552';
  for (const fn of ['templates/product.1to1-cam.json', 'templates/product.json', 'templates/product.1to1.json']) {
    const f = await gql(`query($id:ID!,$fn:[String!]!){theme(id:$id){files(first:5,filenames:$fn){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`, { id: tid, fn: [fn] });
    const n = f.theme.files.nodes[0];
    if (!n) { console.log(fn, 'MISSING'); continue; }
    const b = n.body.content || '';
    const c = re => (b.match(re) || []).length;
    console.log(`-- ${fn} size=${n.size} threeDays=${c(/3 business days/gi)} twoDays=${c(/2 business days/gi)} nine13=${c(/9–13|9-13/gi)} ten17=${c(/10–17 business days/gi)} upto7=${c(/up to 7 business days/gi)} tenDays=${c(/10 business days/gi)} three5=${c(/3–5 business days/gi)}`);
  }
}
main().catch(e => { console.error(e); process.exit(1); });
