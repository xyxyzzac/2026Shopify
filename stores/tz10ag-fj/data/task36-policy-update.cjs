const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const files = {
  TERMS_OF_SERVICE: 'stores/tz10ag-fj/data/policies/task36-policy-write/terms-of-service.html',
  REFUND_POLICY: 'stores/tz10ag-fj/data/policies/task36-policy-write/refund-policy.html',
  SHIPPING_POLICY: 'stores/tz10ag-fj/data/policies/task36-policy-write/shipping-policy.html',
};
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: query, variables: variables }) });
  const t = await r.text(); const j = JSON.parse(t);
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 500));
  return j.data;
}
(async () => {
  const mutation = 'mutation($p: ShopPolicyInput!) { shopPolicyUpdate(shopPolicy: $p) { shopPolicy { id type title } userErrors { field message } } }';
  const out = [];
  for (const type of Object.keys(files)) {
    const body = fs.readFileSync(files[type], 'utf8');
    const d = await gql(mutation, { p: { type: type, body: body } });
    const rec = { type, bodyLen: body.length, result: d.shopPolicyUpdate };
    out.push(rec);
    console.log(type + ' => ' + JSON.stringify(d.shopPolicyUpdate));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/policies/task36-policy-write/update-results.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });