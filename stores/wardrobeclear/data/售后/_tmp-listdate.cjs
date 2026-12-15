// 临时脚本：列出 2026-11-23..11-26 的订单（只读，不打印地址电话）
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..', '..', '..');
function loadToken() {
  const p = path.join(root, '.tools', 'secrets', 'store-token.json');
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  return j.accessToken || j.token || j.access_token;
}
const token = loadToken();
const domain = 'xhj8pg-ir.myshopify.com';
const q = 'query($cursor:String){ orders(first:100, after:$cursor, sortKey:CREATED_AT, reverse:false){ edges{ cursor node{ name email createdAt displayFulfillmentStatus lineItems(first:3){nodes{title quantity}} fulfillments(first:2){ createdAt trackingInfo{number} } } } pageInfo{hasNextPage} } }';
(async () => {
  let cursor = null; const rows = [];
  for (let i = 0; i < 8; i++) {
    const res = await fetch(`https://${domain}/admin/api/2025-07/graphql.json`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
      body: JSON.stringify({ query: q, variables: { cursor } }),
    });
    const j = await res.json();
    if (j.errors) { console.error(JSON.stringify(j.errors)); process.exit(1); }
    const d = j.data.orders;
    for (const e of d.edges) {
      const n = e.node;
      const c = n.createdAt.slice(0, 10);
      if (c >= '2026-11-23' && c <= '2026-11-26') {
        rows.push(`${n.name} | ${n.email} | ${n.createdAt} | items: ${n.lineItems.nodes.map(x => x.quantity + 'x ' + x.title.slice(0, 40)).join('; ')} | fulfilled: ${n.fulfillments.map(f => f.createdAt).join(',')} | track: ${n.fulfillments.flatMap(f => f.trackingInfo.map(t => t.number)).join(',')}`);
      }
    }
    if (!d.pageInfo.hasNextPage) break; cursor = d.edges[d.edges.length - 1].cursor;
  }
  console.log(rows.join('\n'));
})();
