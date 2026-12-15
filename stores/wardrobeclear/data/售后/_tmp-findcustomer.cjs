// 临时脚本：按客户邮箱在 WC 订单里找对应订单（只读；不打印地址/电话）
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..', '..', '..');
function loadToken() {
  const cands = [
    path.join(root, '.tools', 'secrets', 'store-token.json'),
    path.join(root, '.tools', 'secrets', 'store-token-glomyx.json'),
  ];
  for (const p of cands) {
    try { const j = JSON.parse(fs.readFileSync(p, 'utf8')); const t = j.accessToken || j.token || j.access_token; if (t) return t; } catch {}
  }
  throw new Error('no token');
}
const token = loadToken();
const domain = 'xhj8pg-ir.myshopify.com';
const emails = (process.argv[2] || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
const q = 'query($cursor:String){ orders(first:100, after:$cursor, sortKey:CREATED_AT){ edges{ cursor node{ name email createdAt displayFulfillmentStatus lineItems(first:5){nodes{title quantity}} fulfillments(first:3){ createdAt trackingInfo{number} } } } pageInfo{hasNextPage} } }';
(async () => {
  let cursor = null; const rows = [];
  for (let i = 0; i < 6; i++) {
    const res = await fetch(`https://${domain}/admin/api/2025-07/graphql.json`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
      body: JSON.stringify({ query: q, variables: { cursor } }),
    });
    const j = await res.json();
    if (j.errors) { console.error(JSON.stringify(j.errors)); process.exit(1); }
    const d = j.data.orders;
    for (const e of d.edges) {
      const n = e.node;
      const email = (n.email || '').toLowerCase();
      if (emails.includes(email)) {
        rows.push({
          order: n.name, email, created: n.createdAt, status: n.displayFulfillmentStatus,
          total: (n.totalPriceSet && n.totalPriceSet.shopMoney) ? n.totalPriceSet.shopMoney.amount + ' ' + n.totalPriceSet.shopMoney.currencyCode : '',
          items: n.lineItems.nodes.map(x => `${x.quantity}x ${x.title}`).join(' | '),
          fulfilled: n.fulfillments.map(f => f.createdAt).join(','),
          tracking: n.fulfillments.flatMap(f => f.trackingInfo.map(t => t.number)).join(','),
        });
      }
    }
    if (!d.pageInfo.hasNextPage) break; cursor = d.edges[d.edges.length - 1].cursor;
  }
  console.log(JSON.stringify(rows, null, 1));
})();
