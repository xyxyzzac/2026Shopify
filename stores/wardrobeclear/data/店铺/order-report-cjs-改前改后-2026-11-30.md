# order-report.cjs 改前改后（2026-11-30）

- 文件：`tools/order-report.cjs`（路径不变，未复制新脚本）
- 依据：CEO 2026-11-30 08:0x 批准（只读取数脚本，不动店铺数据，不用董事长票）
- 起因：`#1003`–`#1005` 在 08:00 那轮从两张表同时消失。查实是 `first: 50` 把超出窗口的 3 张老单静默丢掉，fulfillment 与单号都在。
- 改法：`pageInfo.hasNextPage` + `after` 游标循环拉全量；表头加「脚本取数窗口：全量（分页 N 页，每页 … 单，共 N 单）」和「共 N 单」口径。

## 改前（第 98–119 行）

```js
async function main() {
  const token = JSON.parse(fs.readFileSync(TOKEN_FILES[SHOP], 'utf8')).access_token;
  const q = `query{ orders(first:50, sortKey:CREATED_AT, reverse:true, query:"financial_status:paid OR financial_status:refunded"){ nodes{
    name createdAt cancelledAt totalPriceSet{shopMoney{amount}}
    displayFulfillmentStatus displayFinancialStatus
    shippingAddress{ firstName provinceCode countryCode }
    lineItems(first:3){ nodes{ quantity product{ id } title } }
    fulfillments{ status createdAt trackingInfo{ number } }
  } } }`;
  const res = await fetch(`https://${DOMAINS[SHOP]}/admin/api/2025-01/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query: q }),
  });
  const j = await res.json();
  if (j.errors) { console.error(JSON.stringify(j.errors).slice(0, 400)); process.exit(1); }

  const now = Date.now();
  ...
  for (const o of j.data.orders.nodes) {
```

改前表头（第 152–153 行）：

```js
  console.log(`== ${SHOP} 订单与发货 ${new Date().toISOString()} ==`);
  console.log(`有效订单 ${shipped.length + pending.length}（不含已取消 ${j.data.orders.nodes.filter((o) => o.cancelledAt).length}），GMV $${gmv.toFixed(2)}，已发货 ${shipped.length}，待发 ${pending.length}`);
```

## 改后（第 98–137 行）

```js
// 全量分页取单（CEO 2026-11-30 批）：旧版只取 first:50，第 51 单起被静默丢掉；
// 单量超过 50 后最老的几单会「消失」在两张表外（数据没丢）。现改为 pageInfo 游标循环拉全量。
async function fetchAllOrders(token) {
  const q = `query($after: String){ orders(first:50, after:$after, sortKey:CREATED_AT, reverse:true, query:"financial_status:paid OR financial_status:refunded"){ pageInfo{ hasNextPage endCursor } nodes{
    name createdAt cancelledAt totalPriceSet{shopMoney{amount}}
    displayFulfillmentStatus displayFinancialStatus
    shippingAddress{ firstName provinceCode countryCode }
    lineItems(first:3){ nodes{ quantity product{ id } title } }
    fulfillments{ status createdAt trackingInfo{ number } }
  } } }`;
  const nodes = [];
  const pageSizes = [];
  let after = null;
  for (let page = 1; ; page += 1) {
    const res = await fetch(`https://${DOMAINS[SHOP]}/admin/api/2025-01/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
      body: JSON.stringify({ query: q, variables: { after } }),
    });
    const j = await res.json();
    if (j.errors) { console.error(JSON.stringify(j.errors).slice(0, 400)); process.exit(1); }
    const conn = j.data.orders;
    nodes.push(...conn.nodes);
    pageSizes.push(conn.nodes.length);
    if (!conn.pageInfo.hasNextPage) break;
    after = conn.pageInfo.endCursor;
    if (page >= 200) throw new Error('分页超过 200 页，已中止');
  }
  return { nodes, pageSizes };
}

async function main() {
  const token = JSON.parse(fs.readFileSync(TOKEN_FILES[SHOP], 'utf8')).access_token;
  const { nodes: allOrders, pageSizes } = await fetchAllOrders(token);

  const now = Date.now();
  ...
  for (const o of allOrders) {
```

改后表头：

```js
  console.log(`== ${SHOP} 订单与发货 ${new Date().toISOString()} ==`);
  console.log(`脚本取数窗口：全量（分页 ${pageSizes.length} 页，每页 ${pageSizes.join('/')} 单，共 ${allOrders.length} 单）`);
  console.log(`有效订单 ${shipped.length + pending.length}（不含已取消 ${allOrders.filter((o) => o.cancelledAt).length}），GMV $${gmv.toFixed(2)}，已发货 ${shipped.length}，待发 ${pending.length}`);
```

## 重跑结果（2026-11-30 08:03 CST）

```
== wardrobeclear 订单与发货 2026-11-30T00:03:29.397Z ==
脚本取数窗口：全量（分页 2 页，每页 50/3 单，共 53 单）
有效订单 52（不含已取消 1），GMV $1468.61，已发货 24，待发 28

#1005 | Elizabeth | 女 | 11-23 19:02 | 4 pants | SYD8382691608YQ | 4 天 16 小时
#1004 | Guillermo | 男 | 11-23 13:57 | 4 pants x2 | SYD8382727455YQ | 4 天 16 小时
#1003 | James | 男 | 11-23 06:51 | 4 pants | SYD8382750516YQ | 4 天 16 小时
```

- 分页走通证据：第 2 页 3 单（`每页 50/3`），这 3 单只可能来自第二页，且 `#1003`–`#1005` 已在已发货表。
- 输出留档：`stores/wardrobeclear/data/店铺/order-report-run-2026-11-30-0810.txt`（61 行）
