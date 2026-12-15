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
const FN = 'templates/product.1to1-cam.json';
const DIR = 'stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/';
function counts(s) {
  const c = re => (s.match(re) || []).length;
  return {
    threeDays: c(/3 business days/gi), twoDays: c(/2 business days/gi),
    nine13: c(/9&ndash;13/g), nine14: c(/9&ndash;14/g), ten18: c(/10&ndash;18/g), fifteen30: c(/15&ndash;30/g),
    ten17: c(/10&ndash;17 business days/g), upto7: c(/up to 7 business days/gi), three5: c(/3&ndash;5 business days/gi), tenDays: c(/10 business days/gi),
    five7: c(/5&ndash;7 business days/gi)
  };
}
async function main() {
  const f = await gql(`query($id:ID!,$fn:[String!]!){theme(id:$id){files(first:5,filenames:$fn){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`, { id: THEME, fn: [FN] });
  const before = f.theme.files.nodes[0].body.content;
  fs.writeFileSync(`${DIR}g10d-cam-tpl-before.json`, before);
  let out = before;
  const applied = [];
  const simple = [
    ['Ships within 3 business days.', 'Ships within 2 business days.'],
    ['Orders are processed within 3 business days after payment is confirmed.', 'Orders are processed within 2 business days (Monday-Friday).']
  ];
  for (const [a, b] of simple) {
    const n = out.split(a).length - 1;
    applied.push({ step: 'simple', from: a, to: b, hits: n });
    if (n < 1) throw new Error('missing: ' + a);
    out = out.split(a).join(b);
  }
  const esc = s => s.replace(/"/g, '\\"');
  const listRe = /<p style=\\"margin:0 0 8px\\"><b>Delivery times<\/b>[\s\S]*?<\/ul>/;
  const listM = out.match(listRe);
  if (!listM) throw new Error('delivery list not found');
  const listNew = esc('<p style="margin:0 0 10px"><b>Delivery times.</b> Delivery takes 10&ndash;17 business days after dispatch.</p>');
  applied.push({ step: 'delivery-list', from: listM[0].slice(0, 160), to: listNew, hits: 1 });
  out = out.replace(listRe, listNew);
  const refRe = /<p style=\\"margin:0\\"><b>Refunds\.<\/b>[\s\S]*?post the refund to your account\.<\/p>/;
  const refM = out.match(refRe);
  if (!refM) throw new Error('refund paragraph not found');
  const refNew = esc('<p style="margin:0"><b>Refunds.</b> We process refunds within 10 business days of receiving your return, and it can take up to 7 business days to appear on your statement.</p>');
  applied.push({ step: 'refund', from: refM[0].slice(0, 200), to: refNew, hits: 1 });
  out = out.replace(refRe, refNew);

  const upd = await gql(`mutation($id:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$id, files:$files){upsertedThemeFiles{filename} userErrors{filename message}}}`, { id: THEME, files: [{ filename: FN, body: { type: 'TEXT', value: out } }] });
  console.log('UPSERT', JSON.stringify(upd.themeFilesUpsert));
  const rb = await gql(`query($id:ID!,$fn:[String!]!){theme(id:$id){files(first:5,filenames:$fn){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`, { id: THEME, fn: [FN] });
  const after = rb.theme.files.nodes[0].body.content;
  fs.writeFileSync(`${DIR}g10d-cam-tpl-after.json`, after);
  const obj = { theme: THEME, file: FN, applied, beforeCounts: counts(before), afterCounts: counts(after), beforeLen: before.length, afterLen: after.length, readbackEqual: after === out };
  fs.writeFileSync(`${DIR}g10d-report.json`, JSON.stringify(obj, null, 2));
  console.log('BEFORE', JSON.stringify(obj.beforeCounts));
  console.log('AFTER ', JSON.stringify(obj.afterCounts));
  console.log('len', before.length, '->', after.length, 'equal', obj.readbackEqual);
}
main().catch(e => { console.error(e); process.exit(1); });
