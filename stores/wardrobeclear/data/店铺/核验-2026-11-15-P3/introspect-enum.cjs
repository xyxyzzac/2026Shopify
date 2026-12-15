// 查 ProductOptionUpdateVariantStrategy 的枚举值
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const g = async (q, v) => {
  const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: v || {} }) });
  return r.json();
};
(async () => {
  const q = `{ __type(name:"ProductOptionUpdateVariantStrategy"){ kind enumValues{ name } } }`;
  const r = await g(q);
  console.log(JSON.stringify(r.data.__type));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
