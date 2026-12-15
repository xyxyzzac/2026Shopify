// D2 媒体计划用的单均经济与漏斗反推（只读计算，不联网、不写店铺）
// 用途：把 CPA 上限、CTR/CPM/CVR 反推、7 天预算下的预期单量算成可复核数字。
// 运行：node "stores\wardrobeclear\data\投放\calc\cpa-matrix.cjs"

const AOVS = [
  { sku: 'P1 Corduroy Polo', price: 9.9 },
  { sku: 'P2 Cotton Blend Hoodie', price: 19.99 },
  { sku: 'P3 Oversized Cotton Tee', price: 19.99 },
];
const SHIP = 6.99; // $0.01–29.99 → Express $6.99（docs/当前口径.md）
const MARGINS = [0.3, 0.4, 0.5];
const money = (n) => n.toFixed(2);

console.log('== 1. 按 SKU 的 AOV 与 CPA 上限（CPA = AOV × 毛利率）==');
for (const { sku, price } of AOVS) {
  const aov = price + (price < 30 ? SHIP : 0);
  const cpa = MARGINS.map((m) => money(aov * m)).join(' / ');
  const be = MARGINS.map((m) => (1 / m).toFixed(2)).join(' / ');
  const tgt = MARGINS.map((m) => (1.3 / m).toFixed(2)).join(' / ');
  console.log(`${sku}: price=${money(price)} AOV包含运费=${money(aov)} | CPA上限30/40/50%= ${cpa} | 真实ROAS盈亏平衡=${be} | 目标(×1.3)=${tgt}`);
}

console.log('\n== 2. 漏斗反推：CPA = CPM / (1000 × CTR) / CVR ==');
console.log('（单位：CPM 美元；CPA 美元。CVR 取 1.0% / 1.5% / 2.0% / 2.5% / 3.0%）');
const CPMs = [8, 10, 12, 15];
const CTRs = [0.01, 0.02, 0.03, 0.04, 0.05];
const CVRs = [0.01, 0.015, 0.02, 0.025, 0.03];
for (const cpm of CPMs) {
  for (const ctr of CTRs) {
    const cpc = cpm / (1000 * ctr);
    const row = CVRs.map((cvr) => money(cpc / cvr).padStart(7));
    console.log(`CPM $${String(cpm).padEnd(2)} CTR ${(ctr * 100).toFixed(0)}% → CPC $${money(cpc)} | CPA@CVR 1/1.5/2/2.5/3%: ${row.join('')}`);
  }
}

console.log('\n== 3. 打平所需的 CTR（按 CVR=2%，看 CPM 多少时 CPA 才落在 13.49 内）==');
for (const cpm of CPMs) {
  const needCtr = cpm / (1000 * 0.02 * 13.49);
  console.log(`CPM $${cpm} + CVR 2% → 需要 CTR ≥ ${(needCtr * 100).toFixed(2)}% 才能 CPA ≤ 13.49`);
}

console.log('\n== 4. 7 天预算下的预期单量（CPA 固定 → 单量 = 花费 / CPA）==');
const budgets = [
  { name: '保守 $140（$20/天×7）', amt: 140 },
  { name: '推荐 $148（D1-3 $20 + D4-7 $22）', amt: 148 },
  { name: '上限 $210（$30/天×7）', amt: 210 },
];
for (const b of budgets) {
  const n = [8.09, 10.79, 13.49].map((c) => (b.amt / c).toFixed(1));
  console.log(`${b.name}: 花费 $${b.amt} → 单量 @CPA 8.09/10.79/13.49 = ${n.join(' / ')} 单`);
}

console.log('\n== 5. 单组样本量提示（判定 ROI 需要多少单）==');
for (const cpa of [8.09, 10.79, 13.49]) {
  const n30 = 30 * cpa;
  console.log(`CPA ${cpa} 时，累计 30 单 ≈ 花费 $${money(n30)}；按 $20/天 需要约 ${(n30 / 20).toFixed(1)} 天`);
}
