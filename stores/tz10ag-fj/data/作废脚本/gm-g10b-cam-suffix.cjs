const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json';
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}
const PID = 'gid://shopify/Product/15581384867928';
async function main() {
  const before = await gql(`query{product(id:"${PID}"){templateSuffix title updatedAt}}`);
  console.log('BEFORE', JSON.stringify(before.product));
  const r = await gql(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id templateSuffix updatedAt} userErrors{field message}}}`, { p: { id: PID, templateSuffix: '1to1' } });
  console.log('MUTATION', JSON.stringify(r.productUpdate));
  const after = await gql(`query{product(id:"${PID}"){templateSuffix title descriptionHtml updatedAt mediaCount}}`);
  const p = after.product;
  console.log('AFTER suffix', p.templateSuffix, 'updated', p.updatedAt, 'descLen', p.descriptionHtml.length, 'media', p.media.nodes.length);
  const checks = {
    key_features: (p.descriptionHtml.match(/Key features/gi) || []).length,
    in_the_box: (p.descriptionHtml.match(/In the box/gi) || []).length,
    battery_note: (p.descriptionHtml.match(/Important battery note/gi) || []).length,
    color_guide: (p.descriptionHtml.match(/Color &amp; Accessory Guide|Color & Accessory Guide/g) || []).length,
    imgs: (p.descriptionHtml.match(/<img/g) || []).length,
    myshopline: (p.descriptionHtml.match(/myshopline/gi) || []).length,
    buvoraq: (p.descriptionHtml.match(/buvoraq/gi) || []).length,
    bdzuml: (p.descriptionHtml.match(/bdzuml/gi) || []).length
  };
  console.log('DESC_CHECKS', JSON.stringify(checks));
  fs.writeFileSync('stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/g10b-camera-suffix.json', JSON.stringify({ before: before.product, after: { suffix: p.templateSuffix, updatedAt: p.updatedAt, descLen: p.descriptionHtml.length }, checks }, null, 2));
}
main().catch(e => { console.error(e); process.exit(1); });
