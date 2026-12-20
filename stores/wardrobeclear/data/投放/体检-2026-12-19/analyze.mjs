// 体检 2026-12-19 · 拒付与 ROAS 管线 —— 指标计算（只读本地 JSON，不联网、不写店铺）
// 用法：node analyze.mjs <orders.json> <店> <out-metrics.json> [EUR→USD 汇率] [汇率来源说明]
// 口径：
//   - 月份按 Asia/Shanghai（CST, UTC+8）切分，与项目所有报告一致；卡组织/钱海按其处理日切月，月界可能差 1 天。
//   - 测试单（order.test=true）全部剔除。
//   - GMV（下单口径）= Σ totalPriceSet（含已取消单）；退款 = Σ totalRefundedSet；净 GMV = GMV − 退款。
//   - 拒付：Shopify 对钱海（非 Shopify Payments）没有 disputes 数据 → 记为「数据缺失」，不填 0。
//   - 拒付分母：当月 SALE/SUCCESS 交易笔数（DRR 全部方式；VAMP 只 Visa；ECM 只 Mastercard 且取上月）。
//     Apple Pay / Google Pay 在 Shopify 里无卡组织字段 → 给出区间 [已知 Visa, 已知 Visa + 未知卡组织钱包]。
//   - 触线笔数 = 使 k/分母 ≥ 线 的最小整数 k。
import fs from 'node:fs';

const [inFile, store, outFile, fxArg, fxNote] = process.argv.slice(2);
if (!inFile || !store || !outFile) {
  console.error('用法: node analyze.mjs <orders.json> <店> <out.json> [EUR→USD] [汇率来源]');
  process.exit(2);
}
const FX = fxArg ? Number(fxArg) : null;
const raw = JSON.parse(fs.readFileSync(inFile, 'utf8'));
const allOrders = raw.orders;
const orders = allOrders.filter((o) => !o.test);
const testOrders = allOrders.filter((o) => o.test).map((o) => o.name);

const LINES = { DRR_WARN: 0.03, DRR_OBSERVE: 0.008, VAMP: 0.015, ECM: 0.015 };
const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const pct = (a, b) => (b ? r2((a / b) * 100) : null);
const num = (m) => Number(m?.shopMoney?.amount ?? 0);
const ccyOf = (m) => m?.shopMoney?.currencyCode ?? null;
const cstMonth = (iso) => new Date(new Date(iso).getTime() + 8 * 3600e3).toISOString().slice(0, 7);
const cstDate = (iso) => new Date(new Date(iso).getTime() + 8 * 3600e3).toISOString().slice(0, 10);
const addDays = (iso, d) => new Date(new Date(iso).getTime() + d * 86400e3).toISOString().slice(0, 10);
const cnt = (arr) => arr.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {});
const breachK = (line, denom) => (denom > 0 ? Math.max(1, Math.ceil(line * denom - 1e-9)) : null);
const onePct = (denom) => (denom > 0 ? r2(100 / denom) : null);

// 客户首字母只从 sweep 报表取（本次拉单未取姓名）
const sweepPath = '.tools/reports-raw/sweep-14d-2026-12-18T2345.json';
const initials = {};
try {
  const sw = JSON.parse(fs.readFileSync(sweepPath, 'utf8'));
  for (const s of sw.stores) for (const o of s.shipping.orders) initials[o.name] = o.initials;
} catch { /* 无 sweep 时首字母留空 */ }

// ---------- A. 订单与金额 ----------
const currency = [...new Set(orders.map((o) => ccyOf(o.totalPriceSet)))];
const gmvGross = r2(orders.reduce((s, o) => s + num(o.totalPriceSet), 0));
const cancelled = orders.filter((o) => o.cancelledAt);
const effective = orders.filter((o) => !o.cancelledAt);
const gmvEffective = r2(effective.reduce((s, o) => s + num(o.totalPriceSet), 0));
const refunded = orders.filter((o) => num(o.totalRefundedSet) > 0);
const refundAmt = r2(orders.reduce((s, o) => s + num(o.totalRefundedSet), 0));
const gmvNet = r2(gmvGross - refundAmt);
const shipping = r2(orders.reduce((s, o) => s + num(o.totalShippingPriceSet), 0));
const discounts = r2(orders.reduce((s, o) => s + num(o.totalDiscountsSet), 0));
const dates = orders.map((o) => o.createdAt).sort();
const fx = (v) => (FX && currency[0] === 'EUR' ? r2(v * FX) : null);

const amountDist = cnt(orders.map((o) => num(o.totalPriceSet).toFixed(2)));
const byDay = {};
for (const o of orders) {
  const d = cstDate(o.createdAt);
  byDay[d] = byDay[d] || { orders: 0, gmv: 0 };
  byDay[d].orders++;
  byDay[d].gmv = r2(byDay[d].gmv + num(o.totalPriceSet));
}

// 12-15 00:00 CST 截点复核（docs/当前口径.md 引用的 110 单 / $3,296.10）
const cut1215 = orders.filter((o) => new Date(o.createdAt) < new Date('2026-12-14T16:00:00Z'));
const check1215 = { orders: cut1215.length, gmv: r2(cut1215.reduce((s, o) => s + num(o.totalPriceSet), 0)) };

// ---------- B. 支付方式与卡组织 ----------
const tx = orders.flatMap((o) => o.transactions.filter((t) => !t.test).map((t) => ({ ...t, order: o.name, orderCreatedAt: o.createdAt })));
const sales = tx.filter((t) => t.kind === 'SALE' && t.status === 'SUCCESS');
const fails = tx.filter((t) => t.kind === 'SALE' && t.status === 'FAILURE');
const refundsTx = tx.filter((t) => t.kind === 'REFUND' && t.status === 'SUCCESS');
const brandOf = (t) => t.paymentDetails?.company || (t.gateway === 'Afterpay' ? 'Afterpay(BNPL)' : `未知卡组织(${t.formattedGateway})`);
const gatewayMix = {};
for (const t of sales) {
  const g = t.formattedGateway;
  gatewayMix[g] = gatewayMix[g] || { tx: 0, amount: 0 };
  gatewayMix[g].tx++;
  gatewayMix[g].amount = r2(gatewayMix[g].amount + num(t.amountSet));
}
const brandMix = cnt(sales.map(brandOf));
const failByCode = cnt(fails.map((t) => `${t.errorCode}:${t.paymentDetails?.company || '?'}`));
const failOrders = {};
for (const t of fails) failOrders[t.order] = (failOrders[t.order] || 0) + 1;
const attemptsOcean = tx.filter((t) => t.kind === 'SALE' && t.gateway === 'Oceanpayment(Direct)');

// ---------- C. 月度分母与触线敏感度 ----------
const months = [...new Set(sales.map((t) => cstMonth(t.createdAt)))].sort();
const monthly = {};
for (const m of months) {
  const s = sales.filter((t) => cstMonth(t.createdAt) === m);
  const visa = s.filter((t) => t.paymentDetails?.company === 'Visa').length;
  const mc = s.filter((t) => t.paymentDetails?.company === 'Mastercard').length;
  const amex = s.filter((t) => t.paymentDetails?.company === 'American Express').length;
  const disc = s.filter((t) => t.paymentDetails?.company === 'Discover').length;
  const wallet = s.filter((t) => !t.paymentDetails && t.gateway !== 'Afterpay').length; // Apple/Google Pay，卡组织未知
  const bnpl = s.filter((t) => t.gateway === 'Afterpay').length;
  const all = s.length;
  monthly[m] = {
    successAll: all, visaKnown: visa, mcKnown: mc, amex, discover: disc, walletUnknownBrand: wallet, afterpay: bnpl,
    drr: { denom: all, onePct: onePct(all), breachObserve08: breachK(LINES.DRR_OBSERVE, all), breachWarn3: breachK(LINES.DRR_WARN, all) },
    vamp: {
      denomRange: [visa, visa + wallet],
      onePctRange: [onePct(visa + wallet), onePct(visa)],
      breach15Range: [breachK(LINES.VAMP, visa), breachK(LINES.VAMP, visa + wallet)],
    },
  };
}
// ECM：当月拒付 / 上月 MC 成功交易
const ecm = {};
for (let i = 1; i < months.length; i++) {
  const prev = monthly[months[i - 1]];
  ecm[months[i]] = {
    denomMonth: months[i - 1],
    denomRange: [prev.mcKnown, prev.mcKnown + prev.walletUnknownBrand],
    onePctRange: [onePct(prev.mcKnown + prev.walletUnknownBrand), onePct(prev.mcKnown)],
    breach15Range: [breachK(LINES.ECM, prev.mcKnown), breachK(LINES.ECM, prev.mcKnown + prev.walletUnknownBrand)],
    schemeMinChargebacks: 100,
  };
}

// ---------- D. 风控信号与拒付观察名单 ----------
const riskRec = cnt(orders.map((o) => o.risk?.recommendation || 'NONE'));
const riskFlagged = orders.filter((o) => ['INVESTIGATE', 'CANCEL'].includes(o.risk?.recommendation));
const riskFlaggedShipped = riskFlagged.filter((o) => o.displayFulfillmentStatus === 'FULFILLED');
const avsCvvUnavailable = orders.filter((o) => (o.risk?.assessments || []).some((a) => a.facts.some((f) => /CVV\) isn't available/.test(f.description)))).length;
const disputesSeen = orders.reduce((s, o) => s + o.disputes.length, 0);

const watch = [];
for (const o of orders) {
  const signals = [];
  const rec = o.risk?.recommendation;
  if (rec === 'CANCEL') signals.push('Shopify 风险 HIGH（建议取消）');
  if (rec === 'INVESTIGATE') signals.push('Shopify 风险 MEDIUM（建议调查）');
  const nf = failOrders[o.name] || 0;
  if (nf >= 2) {
    const codes = [...new Set(fails.filter((t) => t.order === o.name).map((t) => t.errorCode))].join('/');
    signals.push(`付款前失败 ${nf} 次（${codes}）`);
  }
  const cards = (o.risk?.assessments || []).flatMap((a) => a.facts).find((f) => /attempted with \d+ credit cards/.test(f.description));
  if (cards && /with ([2-9]|\d{2,}) credit cards/.test(cards.description)) signals.push(cards.description.replace('Payment was attempted with', '尝试').replace('credit cards', '张卡'));
  if (o.cancelReason === 'FRAUD') signals.push('已按 FRAUD 取消并退款');
  if (!signals.length) continue;
  const sale = o.transactions.find((t) => t.kind === 'SALE' && t.status === 'SUCCESS');
  watch.push({
    order: o.name,
    initials: initials[o.name] || '',
    createdCST: cstDate(o.createdAt),
    amount: num(o.totalPriceSet),
    currency: ccyOf(o.totalPriceSet),
    pay: sale ? `${sale.formattedGateway}${sale.paymentDetails?.company ? ' / ' + sale.paymentDetails.company : ''}` : '-',
    risk: rec,
    signals,
    fulfillment: o.displayFulfillmentStatus,
    financial: o.displayFinancialStatus,
    refunded: num(o.totalRefundedSet),
    fraudWindowEnd120d: addDays(o.createdAt, 120),
  });
}
const openExposure = watch.filter((w) => w.refunded === 0 && w.fulfillment === 'FULFILLED');

// ---------- E. 归因（Shopify customerJourneySummary） ----------
const isTikTokPaid = (v) => !!v?.utmParameters && /tiktok/i.test(v.utmParameters.source || '') && /paid/i.test(v.utmParameters.medium || '');
const attr = orders.map((o) => {
  const c = o.customerJourneySummary || {};
  const ft = isTikTokPaid(c.firstVisit);
  const lt = isTikTokPaid(c.lastVisit);
  return {
    o, ft, lt, any: ft || lt,
    campaignFirst: ft ? c.firstVisit.utmParameters.campaign : null,
    campaignLast: lt ? c.lastVisit.utmParameters.campaign : null,
    utmContent: c.lastVisit?.utmParameters?.content || c.firstVisit?.utmParameters?.content || '',
    firstSource: c.firstVisit?.source || '(none)',
    lastPaidClickCST: lt ? cstDate(c.lastVisit.occurredAt) : ft ? cstDate(c.firstVisit.occurredAt) : null,
  };
});
const tiktokAny = attr.filter((a) => a.any);
const gmvOf = (arr) => r2(arr.reduce((s, a) => s + num(a.o.totalPriceSet), 0));
const refundOf = (arr) => r2(arr.reduce((s, a) => s + num(a.o.totalRefundedSet), 0));
const byCampaign = {};
for (const a of attr.filter((x) => x.ft || x.lt)) {
  const k = a.campaignFirst || a.campaignLast;
  byCampaign[k] = byCampaign[k] || { orders: 0, gmv: 0, refunds: 0, riskFlagged: 0, firstClick: '9999', lastClick: '0000' };
  const b = byCampaign[k];
  b.orders++;
  b.gmv = r2(b.gmv + num(a.o.totalPriceSet));
  b.refunds = r2(b.refunds + num(a.o.totalRefundedSet));
  if (['INVESTIGATE', 'CANCEL'].includes(a.o.risk?.recommendation)) b.riskFlagged++;
  const c = a.o.customerJourneySummary;
  for (const v of [c.firstVisit, c.lastVisit]) {
    if (!isTikTokPaid(v)) continue;
    const d = cstDate(v.occurredAt);
    if (d < b.firstClick) b.firstClick = d;
    if (d > b.lastClick) b.lastClick = d;
  }
}
const nonPaidSources = cnt(attr.filter((a) => !a.any).map((a) => a.firstSource));
const latestPaidClick = tiktokAny.map((a) => a.lastPaidClickCST).sort().pop() || null;
const utmContentFilled = attr.filter((a) => a.utmContent).length;
const riskByChannel = {
  tiktokPaid: { orders: tiktokAny.length, riskFlagged: tiktokAny.filter((a) => ['INVESTIGATE', 'CANCEL'].includes(a.o.risk?.recommendation)).length },
  other: { orders: attr.length - tiktokAny.length, riskFlagged: attr.filter((a) => !a.any && ['INVESTIGATE', 'CANCEL'].includes(a.o.risk?.recommendation)).length },
};

// ---------- F. 商品结构 ----------
const productMix = {};
for (const o of orders) for (const li of o.lineItems.nodes) {
  const k = li.product?.handle || li.title;
  productMix[k] = productMix[k] || { orders: 0, units: 0 };
  productMix[k].orders++;
  productMix[k].units += li.quantity;
}

const out = {
  store,
  generatedAt: new Date().toISOString(),
  source: { ordersFile: inFile, fetchedAt: raw.fetchedAt, since: raw.since, script: 'stores/wardrobeclear/data/投放/体检-2026-12-19/analyze.mjs' },
  fx: FX ? { EURUSD: FX, note: fxNote || '' } : null,
  window: { firstOrder: dates[0], lastOrder: dates[dates.length - 1], testOrdersExcluded: testOrders },
  orders: {
    total: orders.length, cancelled: cancelled.length, effective: effective.length,
    currency, gmvGross, gmvGrossUSD: fx(gmvGross), gmvEffective, gmvEffectiveUSD: fx(gmvEffective),
    refundOrders: refunded.length, refundAmount: refundAmt, refundAmountUSD: fx(refundAmt),
    gmvNet, gmvNetUSD: fx(gmvNet),
    aovEffective: effective.length ? r2(gmvEffective / effective.length) : null,
    aovEffectiveUSD: effective.length && fx(gmvEffective) !== null ? r2(fx(gmvEffective) / effective.length) : null,
    refundRateCountPct: pct(refunded.length, orders.length), refundRateAmountPct: pct(refundAmt, gmvGross),
    shippingCollected: shipping, discounts,
    refundedDetail: refunded.map((o) => ({ order: o.name, initials: initials[o.name] || '', amount: num(o.totalRefundedSet), cancelReason: o.cancelReason, refundedCST: o.refunds.map((r) => cstDate(r.createdAt)) })),
    amountDist, byDay, check1215,
  },
  payments: {
    saleSuccessTx: sales.length, saleFailTx: fails.length, refundTx: refundsTx.length,
    gatewayMix, brandMix, failByCode, failOrders,
    oceanAttempts: attemptsOcean.length,
    oceanDeclineRatePct: pct(attemptsOcean.filter((t) => t.status === 'FAILURE').length, attemptsOcean.length),
  },
  chargebacks: {
    shopifyDisputes: disputesSeen,
    status: '数据缺失：钱海（Oceanpayment）不是 Shopify Payments，Shopify disputes 恒为空；stores/*/data/投放/oceanpayment/ 目录为空',
    monthly, ecm,
  },
  risk: {
    recommendation: riskRec,
    flagged: riskFlagged.length, flaggedShipped: riskFlaggedShipped.length,
    avsCvvUnavailableOrders: avsCvvUnavailable,
    watchlist: watch, openExposureCount: openExposure.length,
    openExposureAmount: r2(openExposure.reduce((s, w) => s + w.amount, 0)),
  },
  attribution: {
    tiktokPaidAnyTouch: tiktokAny.length, tiktokPaidFirstTouch: attr.filter((a) => a.ft).length, tiktokPaidLastTouch: attr.filter((a) => a.lt).length,
    tiktokPaidGMV: gmvOf(tiktokAny), tiktokPaidRefunds: refundOf(tiktokAny),
    tiktokPaidSharePct: pct(tiktokAny.length, orders.length),
    nonPaidOrders: attr.length - tiktokAny.length, nonPaidGMV: gmvOf(attr.filter((a) => !a.any)), nonPaidSources,
    latestPaidClickCST: latestPaidClick, utmContentFilledOrders: utmContentFilled,
    byCampaign, riskByChannel,
  },
  productMix,
};
fs.writeFileSync(outFile, JSON.stringify(out, null, 2), 'utf8');

const o2 = out.orders;
console.log(`[${store}] 订单 ${o2.total}（取消 ${o2.cancelled}，剔除测试单 ${testOrders.length}）| ${o2.currency} GMV ${o2.gmvGross} | 退款 ${o2.refundOrders} 单 ${o2.refundAmount} | 净 ${o2.gmvNet}${FX ? ` | USD≈${o2.gmvGrossUSD}/${o2.gmvNetUSD}` : ''} | AOV ${o2.aovEffective}`);
console.log(`[${store}] 成功交易 ${sales.length} / 失败 ${fails.length} | 方式 ${JSON.stringify(gatewayMix)} | 卡组织 ${JSON.stringify(brandMix)}`);
console.log(`[${store}] 月度分母 ${JSON.stringify(Object.fromEntries(Object.entries(monthly).map(([m, v]) => [m, { all: v.successAll, visa: v.visaKnown, mc: v.mcKnown, wallet: v.walletUnknownBrand }])))} | ECM ${JSON.stringify(ecm)}`);
console.log(`[${store}] 风险 ${JSON.stringify(riskRec)} | 标记 ${riskFlagged.length}（已发货 ${riskFlaggedShipped.length}）| AVS/CVV 不可用 ${avsCvvUnavailable}/${orders.length} | 观察名单 ${watch.length}（未退款已发货 ${openExposure.length}，${out.risk.openExposureAmount}）`);
console.log(`[${store}] TikTok 付费归因 任一触点 ${tiktokAny.length}/${orders.length}（首触 ${out.attribution.tiktokPaidFirstTouch}，末触 ${out.attribution.tiktokPaidLastTouch}）GMV ${out.attribution.tiktokPaidGMV} | 最近一次付费点击 ${latestPaidClick} | utm_content 有值 ${utmContentFilled}`);
console.log(`[${store}] 写出 ${outFile}`);
