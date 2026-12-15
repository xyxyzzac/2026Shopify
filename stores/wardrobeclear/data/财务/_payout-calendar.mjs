#!/usr/bin/env node
// 财务 · 回款日历计算（只读本地 JSON，不连店铺）
//
// 口径（CEO/董事长定）：
//   北京时间；每周二、周四回款；T+7。
//   回款日 = 订单日(北京) + 7 天之后、严格晚于该日的第一个周二/周四。
//   校验（董事长给的例子）：
//     11-23 → 12-01(二)　11-24 → 12-03(四)　11-25 → 12-03(四)
//     11-26/27/28/29/30 → 12-08(二)　12-01 → 12-10(四)　12-02 → 12-10(四)
//
// 用法：node stores/wardrobeclear/data/财务/_payout-calendar.mjs --since=2026-11-01 --until=2026-12-31

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../..");

const argv = process.argv.slice(2);
const flags = {};
for (const a of argv) if (a.startsWith("--")) { const [k, ...r] = a.slice(2).split("="); flags[k] = r.length ? r.join("=") : true; }
const WIN_SINCE = flags.since || "2026-11-01";
const WIN_UNTIL = flags.until || "2026-12-31";

const STORES = [
  { key: "wc", file: "stores/wardrobeclear/data/财务/orders-wc-2026-10-15_2026-12-02.json", label: "wardrobeclear" },
  { key: "glomyx", file: "stores/tz10ag-fj/data/财务/orders-glomyx-2026-10-15_2026-12-02.json", label: "tz10ag-fj / Glomyx" },
];

const bj = (iso) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
const addDays = (ymd, n) => {
  const [y, m, d] = ymd.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
};
const dow = (ymd) => { const [y, m, d] = ymd.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
const WD = ["日", "一", "二", "三", "四", "五", "六"];

// T+7 之后严格晚于该日的第一个周二(2)/周四(4)
function payoutDate(orderYmd) {
  let d = addDays(orderYmd, 7);
  for (let i = 0; i < 14; i += 1) {
    d = addDays(d, i === 0 ? 1 : 1); // 严格晚于 +7 那天
    const w = dow(d);
    if (w === 2 || w === 4) return d;
  }
  throw new Error("找不到回款日 " + orderYmd);
}

const money = (n, cur) => `${cur} ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

for (const s of STORES) {
  const d = JSON.parse(readFileSync(join(ROOT, s.file), "utf8"));
  const CUR = d.currency;
  console.log(`\n########## ${s.label}（${CUR}）##########`);
  console.log(`数据：${s.file}`);
  console.log(`拉取时间 ${d.pulled_at}　订单 ${d.count} 单　区间 ${d.since}~${d.until}\n`);

  // 每单：北京日期、回款日、退款金额
  const rows = d.orders.map((o) => {
    const refundAmt = o.refunds.flatMap((r) => r.transactions).filter((t) => t.kind === "refund" && t.status === "success").reduce((a, t) => a + t.amount, 0);
    return { ...o, bjDate: bj(o.created_at), payout: payoutDate(bj(o.created_at)), refundAmt, refundDates: o.refunds.map((r) => bj(r.created_at)), refundNotes: o.refunds.map((r) => r.note) };
  });

  // 校验：订单日 → 回款日 映射
  const map = {};
  for (const r of rows) (map[r.bjDate] ||= { n: 0, payout: r.payout }).n += 1;
  console.log("【订单日 → 回款日】");
  for (const k of Object.keys(map).sort()) console.log(`  ${k}(周${WD[dow(k)]})  ${String(map[k].n).padStart(3)} 单  →  ${map[k].payout}(周${WD[dow(map[k].payout)]})`);

  // 回款日汇总
  const buckets = {};
  for (const r of rows) {
    if (r.payout < WIN_SINCE || r.payout > WIN_UNTIL) continue;
    const b = (buckets[r.payout] ||= { n: 0, gmv: 0, refund: 0, orders: [], refunds: [] });
    b.n += 1; b.gmv += r.total_price; b.refund += r.refundAmt;
    b.orders.push(r.name);
    if (r.refundAmt > 0) b.refunds.push({ name: r.name, amt: r.refundAmt, on: r.refundDates.join(","), note: r.refundNotes.join(";") });
  }

  // 窗口内所有回款日（含空的）
  const allDates = [];
  for (let dd = WIN_SINCE; dd <= WIN_UNTIL; dd = addDays(dd, 1)) { const w = dow(dd); if (w === 2 || w === 4) allDates.push(dd); }

  console.log(`\n【回款日历 ${WIN_SINCE} ~ ${WIN_UNTIL}】`);
  console.log("回款日 | 周 | 笔数 | GMV | 退款 | 净额 | 来源订单日");
  let tot = { n: 0, gmv: 0, refund: 0 };
  for (const dt of allDates) {
    const b = buckets[dt];
    const src = b ? [...new Set(rows.filter((r) => r.payout === dt).map((r) => r.bjDate))].sort().join(",") : "";
    if (b) tot = { n: tot.n + b.n, gmv: tot.gmv + b.gmv, refund: tot.refund + b.refund };
    console.log(`${dt} | ${WD[dow(dt)]} | ${b ? b.n : 0} | ${b ? b.gmv.toFixed(2) : "0.00"} | ${b ? b.refund.toFixed(2) : "0.00"} | ${b ? (b.gmv - b.refund).toFixed(2) : "0.00"} | ${src}`);
  }
  console.log(`合计 | — | ${tot.n} | ${tot.gmv.toFixed(2)} | ${tot.refund.toFixed(2)} | ${(tot.gmv - tot.refund).toFixed(2)}`);

  console.log(`\n【退款明细】`);
  const refs = rows.filter((r) => r.refundAmt > 0);
  if (!refs.length) console.log("  无");
  for (const r of refs) console.log(`  ${r.name}  ${money(r.refundAmt, CUR)}  退款日 ${r.refundDates.join(",")}  归属回款日 ${r.payout}  备注「${r.refundNotes.join(";")}」`);

  console.log(`\n【校验】sum(total_price)=${rows.reduce((a, r) => a + r.total_price, 0).toFixed(2)}  sum(current_total_price)=${rows.reduce((a, r) => a + r.current_total_price, 0).toFixed(2)}  差=${(rows.reduce((a, r) => a + r.total_price - r.current_total_price, 0)).toFixed(2)}（应等于退款合计 ${refs.reduce((a, r) => a + r.refundAmt, 0).toFixed(2)}）`);
  console.log(`【订单明细】`);
  for (const r of rows.sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    console.log(`  ${r.name}\t${r.bjDate}\t${r.total_price.toFixed(2)}\t${r.financial_status}\t→ ${r.payout}`);
  }
}
