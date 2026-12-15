#!/usr/bin/env node
// 财务 · 台账 + 指标（只读本地 JSON）
// 用法: node stores/wardrobeclear/data/财务/_ledger-metrics.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");
const TODAY = "2026-12-02";

const STORES = [
  { key: "wc", name: "wardrobeclear", dom: "xhj8pg-ir.myshopify.com",
    json: "stores/wardrobeclear/data/财务/orders-wc-2020-01-01_2026-12-03.json",
    csv: `stores/wardrobeclear/data/财务/台账-wc-2026-12-02.csv` },
  { key: "glomyx", name: "glomyx", dom: "tz10ag-fj.myshopify.com",
    json: "stores/tz10ag-fj/data/财务/orders-glomyx-2020-01-01_2026-12-03.json",
    csv: `stores/tz10ag-fj/data/财务/台账-glomyx-2026-12-02.csv` },
];

const bj = (iso) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
const addDays = (ymd, n) => { const [y, m, d] = ymd.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const dow = (ymd) => { const [y, m, d] = ymd.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
const WD = ["日", "一", "二", "三", "四", "五", "六"];
function payoutDate(orderYmd) {
  let d = addDays(orderYmd, 7);
  for (let i = 0; i < 14; i += 1) {
    d = addDays(d, 1);
    const w = dow(d);
    if (w === 2 || w === 4) return d;
  }
  throw new Error("no payout " + orderYmd);
}
const money = (n) => n.toFixed(2);

for (const s of STORES) {
  const d = JSON.parse(readFileSync(join(ROOT, s.json), "utf8"));
  const CUR = d.currency;
  const rows = d.orders.map((o) => {
    const day = bj(o.created_at);
    const refund = (o.refunds || []).flatMap((r) => r.transactions || [])
      .filter((t) => t.kind === "refund" && t.status === "success").reduce((a, t) => a + t.amount, 0);
    return {
      name: o.name, day, createdAt: o.created_at, amount: o.total_price, cur: o.currency,
      fin: o.financial_status, cancelled: o.cancelled_at || "", cancelReason: o.cancel_reason || "",
      refund, fulfill: o.fulfillment_status || "unfulfilled", payout: payoutDate(day),
      num: o.order_number,
    };
  }).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  // ---------- CSV 台账 ----------
  const head = "单号,下单日(北京),下单时间(原始),金额,币种,支付状态,是否取消,取消原因,退款金额,发货状态,应回款日";
  const body = rows.map((r) => [r.name, r.day, r.createdAt, money(r.amount), r.cur, r.fin, r.cancelled ? "已取消" : "未取消", r.cancelReason || "-", money(r.refund), r.fulfill, r.payout].join(","));
  writeFileSync(join(ROOT, s.csv), "\uFEFF" + [head, ...body].join("\r\n") + "\r\n", "utf8");

  // ---------- 指标 ----------
  const n = rows.length;
  const cancelled = rows.filter((r) => r.cancelled);
  const refunded = rows.filter((r) => r.refund > 0);
  const gmvAll = rows.reduce((a, r) => a + r.amount, 0);
  const refundSum = rows.reduce((a, r) => a + r.refund, 0);
  const valid = rows.filter((r) => !r.cancelled);
  const gmvValid = valid.reduce((a, r) => a + r.amount, 0);
  const netValid = gmvValid - valid.reduce((a, r) => a + r.refund, 0);
  const finCount = rows.reduce((m, r) => (m[r.fin] = (m[r.fin] || 0) + 1, m), {});
  const fulCount = rows.reduce((m, r) => (m[r.fulfill] = (m[r.fulfill] || 0) + 1, m), {});

  console.log(`\n########## ${s.name}（${CUR}）${s.dom} ##########`);
  console.log(`数据文件 ${s.json}　拉取于 ${d.pulled_at}　共 ${n} 单`);
  console.log(`台账 CSV ${s.csv}`);
  console.log(`首单 ${rows[0].day}（原始 ${rows[0].createdAt}）　末单 ${rows.at(-1).day}（原始 ${rows.at(-1).createdAt}）`);
  console.log(`支付状态分布 ${JSON.stringify(finCount)}`);
  console.log(`发货状态分布 ${JSON.stringify(fulCount)}`);
  console.log(`取消单 ${cancelled.length} 单 ${JSON.stringify(cancelled.map((r) => r.name + ":" + money(r.amount) + ":" + r.cancelReason))}`);
  console.log(`退款单 ${refunded.length} 单 ${JSON.stringify(refunded.map((r) => r.name + ":" + money(r.refund) + "@" + r.day))}`);
  console.log(`GMV(全部订单 total_price 合计) ${money(gmvAll)} ${CUR}`);
  console.log(`GMV(剔除已取消) ${money(gmvValid)} ${CUR}`);
  console.log(`退款合计 ${money(refundSum)} ${CUR}`);
  console.log(`净 GMV(剔除取消再减退款) ${money(netValid)} ${CUR}`);
  console.log(`有效订单数(剔除取消) ${valid.length}　全部订单数 ${n}`);
  console.log(`客单价 AOV = 净GMV/有效订单 = ${money(netValid / valid.length)} ${CUR}（毛口径 ${money(gmvValid / valid.length)}）`);
  console.log(`退款率(金额) = 退款合计/剔除取消GMV = ${(refundSum / gmvValid * 100).toFixed(2)}%　退款率(笔数) = ${refunded.length}/${n} = ${(refunded.length / n * 100).toFixed(2)}%`);
  console.log(`退款率(全口径) = 退款合计/全部GMV = ${(refundSum / gmvAll * 100).toFixed(2)}%`);
  console.log(`拒付笔数 N/A（无数据源）　拒付率 DRR N/A　拒付手续费 N/A`);

  // 按日
  const byDay = {};
  for (const r of rows) { const b = (byDay[r.day] ||= { n: 0, gmv: 0, refund: 0 }); b.n += 1; b.gmv += r.amount; b.refund += r.refund; }
  console.log(`\n【按日】日期 | 周 | 单数 | GMV | 退款`);
  for (const k of Object.keys(byDay).sort()) console.log(`${k} | ${WD[dow(k)]} | ${byDay[k].n} | ${money(byDay[k].gmv)} | ${money(byDay[k].refund)}`);

  // 回款桶
  const bk = {};
  for (const r of rows) { const b = (bk[r.payout] ||= { n: 0, gmv: 0, refund: 0, days: new Set() }); b.n += 1; b.gmv += r.amount; b.refund += r.refund; b.days.add(r.day); }
  console.log(`\n【回款桶】回款日 | 周 | 订单周期 | 单数 | GMV | 退款 | 应结净额`);
  for (const k of Object.keys(bk).sort()) {
    const ds = [...bk[k].days].sort();
    const period = ds.length > 1 ? `${ds[0]} ~ ${ds.at(-1)}` : ds[0];
    console.log(`${k} | ${WD[dow(k)]} | ${period} | ${bk[k].n} | ${money(bk[k].gmv)} | ${money(bk[k].refund)} | ${money(bk[k].gmv - bk[k].refund)}`);
  }
  // 截至今日应已回款（回款日 <= 今天）
  const due = rows.filter((r) => r.payout <= TODAY);
  console.log(`\n【截至 ${TODAY} 应已回款】${due.length} 单，GMV ${money(due.reduce((a, r) => a + r.amount, 0))}，退款 ${money(due.reduce((a, r) => a + r.refund, 0))}，应结净额 ${money(due.reduce((a, r) => a + r.amount - r.refund, 0))} ${CUR}`);
  for (const r of due) console.log(`  ${r.name}  下单 ${r.day}  ${money(r.amount)}  退款 ${money(r.refund)}  应回款 ${r.payout}(${WD[dow(r.payout)]})`);
  // 11-25 及之前下单的（CEO 口径）
  const upto = rows.filter((r) => r.day <= "2026-11-25");
  console.log(`【11-25 及之前下单】${upto.length} 单，GMV ${money(upto.reduce((a, r) => a + r.amount, 0))}，退款 ${money(upto.reduce((a, r) => a + r.refund, 0))}，应结净额 ${money(upto.reduce((a, r) => a + r.amount - r.refund, 0))} ${CUR}；回款日分布 ${JSON.stringify(upto.reduce((m, r) => (m[r.payout] = (m[r.payout] || 0) + 1, m), {}))}`);
}
