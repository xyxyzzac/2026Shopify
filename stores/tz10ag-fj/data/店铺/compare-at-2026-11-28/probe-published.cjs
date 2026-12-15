const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('C:/Users/zachary.liu/Desktop/6/2026shopify/.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  return r.json();
}
(async () => {
  const a = await gql(`query { products(first: 12) { nodes { id handle publishedAt updatedAt variants(first: 1) { nodes { compareAtPrice at: contextualPricing(context: { country: AT }) { compareAtPrice { amount } } } } } } }`);
  const nodes = a.data.products.nodes;
  console.log('publishedAt / updatedAt / compareAtPrice / contextualAT');
  for (const n of nodes) {
    const v = n.variants.nodes[0];
    console.log('  ' + n.handle.slice(0, 40).padEnd(40) + ' pub=' + (n.publishedAt || 'null') + ' upd=' + n.updatedAt + ' ca=' + (v.compareAtPrice || 'null') + ' ctx=' + (v.at && v.at.compareAtPrice ? v.at.compareAtPrice.amount : 'null'));
  }
})();
