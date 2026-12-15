// 只读：查 WC 指定订单的发货/揽收字段（不打印地址电话）
// 用法: node check-sla-orders.mjs [订单号...]
import fs from 'node:fs';

const TOKEN = JSON.parse(fs.readFileSync('C:/Users/zachary.liu/Desktop/6/2026shopify/.tools/secrets/store-token.json', 'utf8')).access_token;
const SHOP = 'xhj8pg-ir.myshopify.com';
const names = process.argv.slice(2).map((n) => (n.startsWith('#') ? n : `#${n}`));
const query = `
query($q: String!) {
  orders(first: 30, query: $q, sortKey: CREATED_AT, reverse: true) {
    nodes {
      name createdAt displayFulfillmentStatus displayFinancialStatus
      fulfillments { status createdAt trackingInfo { number company url } }
      lineItems(first: 3) { nodes { title quantity } }
    }
  }
}`;

const res = await fetch(`https://${SHOP}/admin/api/2025-01/graphql.json`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': TOKEN },
  body: JSON.stringify({ query, variables: { q: names.join(' OR ') } }),
});
const json = await res.json();
if (!json.data) { console.error(JSON.stringify(json).slice(0, 800)); process.exit(1); }
for (const o of json.data.orders.nodes) {
  const f = (o.fulfillments || [])[0] || {};
  const t = (f.trackingInfo || [])[0] || {};
  console.log([o.name, o.createdAt, o.displayFulfillmentStatus, o.displayFinancialStatus,
    f.status || '-', f.createdAt || '-', t.number || '-', t.company || '-',
    (o.lineItems.nodes || []).map((l) => `${l.title} x${l.quantity}`).join(' / ')].join(' | '));
}
console.log(`matched=${json.data.orders.nodes.length}`);
