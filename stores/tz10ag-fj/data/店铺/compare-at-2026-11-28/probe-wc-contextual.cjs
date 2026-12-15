// 对照组：WC 有划线价的商品，contextualPricing 是否返回 compareAtPrice
const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('C:/Users/zachary.liu/Desktop/6/2026shopify/.tools/secrets/store-token.json', 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-10/graphql.json';
const Q = `query ($id: ID!) { product(id: $id) { title variants(first: 2) { nodes { id title price compareAtPrice us: contextualPricing(context: { country: US }) { price { amount currencyCode } compareAtPrice { amount currencyCode } } } } } }`;
(async () => {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: Q, variables: { id: 'gid://shopify/Product/15454997807337' } }) });
  const j = await r.json();
  console.log(JSON.stringify(j.data || j.errors, null, 1).slice(0, 1200));
})();
