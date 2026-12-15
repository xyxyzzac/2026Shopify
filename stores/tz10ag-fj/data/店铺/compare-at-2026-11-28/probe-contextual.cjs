// 用 contextualPricing 直接问「奥地利/美国市场」下商品变体的 compareAtPrice 是多少
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token-glomyx.json'), 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';

const Q = `
query ($id: ID!) {
  product(id: $id) {
    title
    variants(first: 3) {
      nodes {
        id title price compareAtPrice
        at: contextualPricing(context: { country: AT }) { price { amount currencyCode } compareAtPrice { amount currencyCode } }
        us: contextualPricing(context: { country: US }) { price { amount currencyCode } compareAtPrice { amount currencyCode } }
        de: contextualPricing(context: { country: DE }) { price { amount currencyCode } compareAtPrice { amount currencyCode } }
      }
    }
  }
}`;

(async () => {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: Q, variables: { id: 'gid://shopify/Product/15581384867928' } }) });
  const j = await r.json();
  if (j.errors) console.log('ERR ' + JSON.stringify(j.errors).slice(0, 400));
  console.log(JSON.stringify(j.data, null, 1));
  fs.writeFileSync(path.join(__dirname, 'contextual-pricing.json'), JSON.stringify(j, null, 1), 'utf8');
})();
