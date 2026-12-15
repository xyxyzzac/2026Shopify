const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('C:/Users/zachary.liu/Desktop/6/2026shopify/.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
const Q = `query { __type(name: "Market") { fields { name type { name kind ofType { name } } } } }`;
(async () => {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: Q }) });
  const j = await r.json();
  if (j.errors) { console.log(JSON.stringify(j.errors).slice(0, 300)); return; }
  const names = j.data.__type.fields.map((f) => f.name);
  console.log('Market fields (' + names.length + '):\n' + names.join(', '));
  console.log('\ncompare-at-ish: ' + names.filter((n) => /compare|price/i.test(n)).join(', '));
})();
