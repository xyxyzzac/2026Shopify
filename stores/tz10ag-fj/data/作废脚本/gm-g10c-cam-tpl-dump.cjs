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
  const f = await gql(`query($id:ID!,$fn:[String!]!){theme(id:$id){files(first:5,filenames:$fn){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`, { id: THEME, fn: ['templates/product.1to1-cam.json'] });
  const body = f.theme.files.nodes[0].body.content;
  fs.writeFileSync('stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g10c-cam-tpl-before.json', body);
  const clean = body.replace(/^\s*\/\*[\s\S]*?\*\//, '').trim();
  const j = JSON.parse(clean);
  for (const [sid, sec] of Object.entries(j.sections || {})) {
    const s = sec.settings || {};
    for (const [k, v] of Object.entries(s)) {
      if (typeof v === 'string' && /business day|9–13|9-13|Delivery|Shipping/i.test(v)) {
        console.log(`### section ${sid} #${sec.type} .settings.${k} (len ${v.length})`);
        console.log(v);
        console.log('---');
      }
    }
    for (const [bid, b] of Object.entries(sec.blocks || {})) {
      const bs = b.settings || {};
      for (const [k, v] of Object.entries(bs)) {
        if (typeof v === 'string' && /business day|9–13|9-13|Delivery|Shipping/i.test(v)) {
          console.log(`### section ${sid} block ${bid} #${b.type} .settings.${k} (len ${v.length})`);
          console.log(v);
          console.log('---');
        }
      }
    }
  }
}
main().catch(e => { console.error(e); process.exit(1); });
