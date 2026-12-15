// 政策页正文字符数（body 是 HTML 标量，整段取回来自己数）
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
(async () => {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': TOKEN },
    body: JSON.stringify({ query: `{ shop { shopPolicies { type body } } }` }) });
  const j = await r.json();
  const rows = (j.data.shop.shopPolicies || []).map(p => ({ type: p.type, chars: (p.body || '').length }));
  console.log(JSON.stringify(rows));
  fs.writeFileSync(path.join(__dirname, 'l2-policy-sizes.json'), JSON.stringify(rows, null, 2), 'utf8');
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
