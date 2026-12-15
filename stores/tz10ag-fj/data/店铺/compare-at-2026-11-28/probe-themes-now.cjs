const fs = require('fs');
const tok = JSON.parse(fs.readFileSync('C:/Users/zachary.liu/Desktop/6/2026shopify/.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
const Q = `query { themes(first: 20) { nodes { id name role updatedAt } } shop { name } }`;
(async () => {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: Q }) });
  const j = await r.json();
  if (j.errors) { console.log(JSON.stringify(j.errors).slice(0, 300)); return; }
  console.log('shop=' + j.data.shop.name);
  for (const t of j.data.themes.nodes) console.log((t.role === 'MAIN' ? 'MAIN ' : '     ') + t.id.split('/').pop() + '  ' + t.role.padEnd(11) + ' ' + t.updatedAt + '  ' + t.name);
})();
