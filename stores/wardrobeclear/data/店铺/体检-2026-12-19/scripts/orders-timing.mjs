// 只读分析：处理时效（下单→首个 fulfillment 创建）、运输时效（fulfillment→deliveredAt）、运费与门槛一致性、国家分布、退款。
// 工作日按 UTC+8（仓库在中国）计：起点当天不算，终点当天算，周一至周五。
import fs from 'node:fs';
const [inp, threshold, fee] = process.argv.slice(2);
const T = Number(threshold), F = Number(fee);
const d = JSON.parse(fs.readFileSync(inp, 'utf8'));
const cst = t => new Date(new Date(t).getTime() + 8 * 3600e3);
function bizDays(a, b) {
  let s = cst(a), e = cst(b); s.setUTCHours(0, 0, 0, 0); e.setUTCHours(0, 0, 0, 0);
  let n = 0; for (let x = new Date(s); x < e;) { x.setUTCDate(x.getUTCDate() + 1); const w = x.getUTCDay(); if (w !== 0 && w !== 6) n++; }
  return n;
}
const q = (arr, p) => { if (!arr.length) return null; const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
const now = new Date();
const live = d.nodes.filter(o => !o.cancelledAt);
const proc = [], hours = [], transit = [], unful = [], country = {}, carriers = {}, shipMismatch = [], statuses = {};
let refunded = 0, refundAmt = 0, gmv = 0, deliveredCount = 0, inTransitCount = 0, estCount = 0;
for (const o of live) {
  const c = o.shippingAddress?.countryCodeV2 || '??'; country[c] = (country[c] || 0) + 1;
  const sub = Number(o.subtotalPriceSet.shopMoney.amount), ship = Number(o.totalShippingPriceSet.shopMoney.amount);
  gmv += sub + ship;
  const r = Number(o.totalRefundedSet.shopMoney.amount); if (r > 0) { refunded++; refundAmt += r; }
  statuses[o.displayFinancialStatus] = (statuses[o.displayFinancialStatus] || 0) + 1;
  if (sub > 0) { const expect = sub >= T ? 0 : F; if (Math.abs(ship - expect) > 0.005) shipMismatch.push(`${o.name} sub=${sub} ship=${ship} expect=${expect} ${c} line=${o.shippingLines.nodes.map(s => s.title).join('/')}`); }
  const fs0 = (o.fulfillments || []).filter(f => f.status !== 'CANCELLED').sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  if (fs0.length) {
    const f = fs0[0];
    proc.push(bizDays(o.createdAt, f.createdAt)); hours.push((new Date(f.createdAt) - new Date(o.createdAt)) / 3600e3);
    for (const t of f.trackingInfo || []) carriers[t.company || '(blank)'] = (carriers[t.company || '(blank)'] || 0) + 1;
    if (!f.trackingInfo?.length) carriers['(no trackingInfo)'] = (carriers['(no trackingInfo)'] || 0) + 1;
    if (f.inTransitAt) inTransitCount++; if (f.estimatedDeliveryAt) estCount++;
    if (f.deliveredAt) { deliveredCount++; transit.push({ o: o.name, c, bd: bizDays(f.createdAt, f.deliveredAt) }); }
  } else unful.push({ o: o.name, c, age: bizDays(o.createdAt, now), fs: o.displayFulfillmentStatus, fin: o.displayFinancialStatus });
}
const first = live.map(o => o.createdAt).sort()[0], last = live.map(o => o.createdAt).sort().slice(-1)[0];
console.log(`orders total=${d.nodes.length} cancelled=${d.nodes.length - live.length} live=${live.length} range=${first?.slice(0,10)}..${last?.slice(0,10)} currency=${live[0]?.currencyCode}`);
console.log(`financial=${JSON.stringify(statuses)}`);
console.log(`GMV(sub+ship, live)=${gmv.toFixed(2)} refundedOrders=${refunded} refundAmt=${refundAmt.toFixed(2)} refundRate(by order)=${(100*refunded/live.length).toFixed(1)}%`);
console.log(`countries=${JSON.stringify(Object.entries(country).sort((a,b)=>b[1]-a[1]))}`);
console.log(`shipping charge mismatches vs (<${T} => ${F}, >=${T} => 0): ${shipMismatch.length}`); shipMismatch.slice(0, 15).forEach(x => console.log('  ' + x));
console.log(`fulfilled(with fulfillment)=${proc.length} unfulfilled=${unful.length}`);
if (proc.length) {
  const over = n => proc.filter(x => x > n).length;
  console.log(`processing bizdays: p50=${q(proc,.5)} p90=${q(proc,.9)} max=${Math.max(...proc)} | >2bd=${over(2)} (${(100*over(2)/proc.length).toFixed(1)}%) >3bd=${over(3)} (${(100*over(3)/proc.length).toFixed(1)}%)`);
  const h48 = hours.filter(h => h > 48).length;
  console.log(`processing calendar hours: p50=${q(hours,.5).toFixed(1)} p90=${q(hours,.9).toFixed(1)} max=${Math.max(...hours).toFixed(1)} | >48h=${h48} (${(100*h48/hours.length).toFixed(1)}%)`);
}
console.log(`carriers=${JSON.stringify(carriers)} inTransitAt set=${inTransitCount} estimatedDeliveryAt set=${estCount} deliveredAt set=${deliveredCount}`);
if (transit.length) { const b = transit.map(t => t.bd); console.log(`transit bizdays (dispatch->delivered): n=${b.length} p50=${q(b,.5)} p90=${q(b,.9)} max=${Math.max(...b)}`); transit.forEach(t => console.log(`  ${t.o} ${t.c} ${t.bd}bd`)); }
console.log(`unfulfilled detail (order / country / bizdays since order / status):`); unful.forEach(u => console.log(`  ${u.o} ${u.c} ${u.age}bd ${u.fs} ${u.fin}`));
