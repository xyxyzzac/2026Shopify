// CEO 独立复核：不复用员工的 analyze.mjs，直接从员工抓取的订单原始文件重算关键数字。
// 用法：node docs/汇报/附件/2026-12-20/verify-metrics.mjs
import fs from 'node:fs';
const files = {
  wardrobeclear: 'stores/wardrobeclear/data/投放/体检-2026-12-19/orders-wardrobeclear-since-2026-11-01.json',
  'tz10ag-fj': 'stores/tz10ag-fj/data/投放/体检-2026-12-19/orders-tz10ag-fj-since-2026-11-01.json',
};
const n = (x) => Number(x || 0);
for (const [store, f] of Object.entries(files)) {
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const all = j.orders;
  const real = all.filter((o) => !(n(o.totalPriceSet.shopMoney.amount) === 0)); // 0 元测试单排除
  const cancelled = real.filter((o) => o.cancelledAt);
  const gmv = real.reduce((a, o) => a + n(o.totalPriceSet.shopMoney.amount), 0);
  const refunded = real.reduce((a, o) => a + n(o.totalRefundedSet?.shopMoney?.amount), 0);
  const refundOrders = real.filter((o) => n(o.totalRefundedSet?.shopMoney?.amount) > 0).length;
  const risk = {}; real.forEach((o) => { const r = o.risk?.recommendation || 'NONE'; risk[r] = (risk[r] || 0) + 1; });
  const riskShipped = real.filter((o) => ['INVESTIGATE', 'CANCEL'].includes(o.risk?.recommendation) && o.displayFulfillmentStatus === 'FULFILLED').length;
  const tt = real.filter((o) => (o.customerJourneySummary?.firstVisit?.utmParameters?.source || '').toLowerCase() === 'tiktok' && (o.customerJourneySummary?.firstVisit?.utmParameters?.medium || '').toLowerCase() === 'paid');
  const ttGmv = tt.reduce((a, o) => a + n(o.totalPriceSet.shopMoney.amount), 0);
  const lastPaidClick = tt.map((o) => o.customerJourneySummary.lastVisit?.occurredAt || o.customerJourneySummary.firstVisit?.occurredAt).sort().pop();
  // 按月统计成功交易（SALE SUCCESS，非测试），卡组织分开
  const months = {};
  for (const o of real) for (const t of o.transactions || []) {
    if (t.kind !== 'SALE' || t.status !== 'SUCCESS' || t.test) continue;
    const m = t.createdAt.slice(0, 7); months[m] ??= { all: 0, Visa: 0, Mastercard: 0, wallet: 0 };
    months[m].all++;
    const c = t.paymentDetails?.company;
    if (c === 'Visa') months[m].Visa++; else if (c === 'Mastercard') months[m].Mastercard++; else if (!c) months[m].wallet++;
  }
  const byDay = {}; real.forEach((o) => { const d = o.createdAt.slice(0, 10); byDay[d] = (byDay[d] || 0) + 1; });
  const after1205 = Object.entries(byDay).filter(([d]) => d >= '2026-12-05').reduce((a, [, c]) => a + c, 0);
  const amt = {}; real.forEach((o) => { const a = o.totalPriceSet.shopMoney.amount; amt[a] = (amt[a] || 0) + 1; });
  console.log(`== ${store} (fetchedAt ${j.fetchedAt})`);
  console.log(`orders(excl 0元测试)=${real.length} cancelled=${cancelled.length} gmvGross=${gmv.toFixed(2)} refunded=${refunded.toFixed(2)} refundOrders=${refundOrders}`);
  console.log(`risk=${JSON.stringify(risk)} riskFlaggedShipped=${riskShipped}`);
  console.log(`tiktokPaidFirstTouch=${tt.length} gmv=${ttGmv.toFixed(2)} share=${(100 * ttGmv / gmv).toFixed(2)}% lastPaidTouch=${lastPaidClick || '-'}`);
  console.log(`successSaleByMonth=${JSON.stringify(months)}`);
  console.log(`firstOrder=${real.map((o) => o.createdAt).sort()[0]} lastOrder=${real.map((o) => o.createdAt).sort().pop()} ordersFrom12-05=${after1205}`);
  console.log(`top amounts=${JSON.stringify(Object.entries(amt).sort((a, b) => b[1] - a[1]).slice(0, 4))}`);
}
