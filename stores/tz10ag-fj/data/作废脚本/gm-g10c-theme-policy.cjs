const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json';
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}
const THEME = 'gid://shopify/OnlineStoreTheme/189067198552';
async function main() {
  const t = await gql(`query($id:ID!){theme(id:$id){id name role files(first:100){nodes{filename size}}}}`, { id: THEME });
  console.log('theme', t.theme.name, t.theme.role);
  const cands = t.theme.files.nodes.filter(n => n.filename.startsWith('templates/product') || n.filename.includes('desc'));
  console.log(cands.map(c => c.filename + '=' + c.size).join('\n'));
  for (const fn of cands.map(c => c.filename)) {
    const f = await gql(`query($id:ID!,$fn:[String!]!){theme(id:$id){files(first:5,filenames:$fn){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`, { id: THEME, fn: [fn] });
    const node = f.theme.files.nodes[0];
    if (!node) { console.log(fn, 'MISSING'); continue; }
    const body = node.body.content || '';
    const c = re => (body.match(re) || []).length;
    console.log(`-- ${fn} size=${node.size} threeDays=${c(/3 business days/gi)} twoDays=${c(/2 business days/gi)} nineThirteen=${c(/9–13|9-13/gi)} tenTo17=${c(/10–17 business days/gi)} upTo7=${c(/up to 7 business days/gi)} tenDays=${c(/10 business days/gi)} threeFive=${c(/3–5 business days/gi)} fifteen30=${c(/15–30/gi)}`);
  }
}
main().catch(e => { console.error(e); process.exit(1); });
