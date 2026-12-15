const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;
const q = `{ t: __type(name: "FulfillmentOrderLineItemsInput") { kind inputFields { name type { kind name ofType { kind name ofType { kind name } } } } } }`;
(async () => {
  const r = await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2025-07/graphql.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query: q }),
  });
  const j = await r.json();
  const f = j?.data?.t?.inputFields || [];
  console.log('FulfillmentOrderLineItemsInput fields:');
  for (const x of f) console.log(' -', x.name, JSON.stringify(x.type));
  fs.writeFileSync('stores/wardrobeclear/data/店铺/发货-2026-11-24/fo-lineitems-input.json', JSON.stringify(j, null, 1), 'utf8');
})();
