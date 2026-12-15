const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('C:/Users/zachary.liu/Desktop/6/2026shopify/.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  return r.json();
}
(async () => {
  const a = await gql('query { priceLists(first: 10) { nodes { id name currency fixedPricesCount } } }');
  console.log('priceLists: ' + JSON.stringify(a.data || a.errors).slice(0, 600));
  const b = await gql('query { catalogs(first: 20) { nodes { id title status priceList { id name } } } }');
  console.log('\ncatalogs: ' + JSON.stringify(b.data || b.errors).slice(0, 900));
})();
