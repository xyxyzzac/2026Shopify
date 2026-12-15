// D5 · P1 三档价下的 AOV / CPA 上限重算（可复跑）
// 用法: node "stores/wardrobeclear/data/投放/calc/variant-aov.cjs"
// 口径: CPA 上限 = AOV × 毛利率档（docs/当前口径.md:19 的 30/40/50% 三档）
// 注意: 变体数占比 ≠ 销量占比，本文件把「按变体数加权」明确标为假设。

const EXPRESS = 6.99;
const FREE_SHIP_THRESHOLD = 30;
const TIERS = { '9.90': 40, '14.99': 105, '19.99': 60 }; // 来自 d3-admin-variants.json P1.priceDist（实测）
const MARGINS = [0.3, 0.4, 0.5];

const total = Object.values(TIERS).reduce((a, b) => a + b, 0);
const items = Object.entries(TIERS).map(([p, c]) => ({ price: Number(p), count: c, share: c / total }));
const weightedItem = items.reduce((s, i) => s + i.price * i.share, 0);

const shipFor = (subtotal) => (subtotal >= FREE_SHIP_THRESHOLD ? 0 : EXPRESS);
const aov = (subtotal) => Number((subtotal + shipFor(subtotal)).toFixed(2));

const strategies = {
  'A 锁 $9.90 单变体（?variant=67879858176233）': aov(9.9),
  'B 裸 handle / 全档单件（按变体数加权·假设）': aov(weightedItem),
  'C 主推中档 $14.99': aov(14.99),
  'D 主推 $19.99（= 现 P2/P3 基准）': aov(19.99),
};

const twoUnit = {
  'A 锁 $9.90 两件': aov(9.9 * 2),
  'C $14.99 两件': aov(14.99 * 2),
  'D $19.99 两件': aov(19.99 * 2),
};

const pad = (s, n) => String(s).padEnd(n, ' ');
const money = (n) => n.toFixed(2);

console.log('=== P1 变体价格分布（实测 d3-admin-variants.json） ===');
for (const i of items) console.log(`  $${money(i.price)} × ${i.count} 个变体 = ${(i.share * 100).toFixed(2)}%`);
console.log(`  合计 ${total} 变体｜加权单价 $${money(weightedItem)}（假设：每个变体销量相同，未验证）`);
console.log('');

console.log('=== 三种落地写法的 AOV 与 CPA 上限 ===');
console.log(pad('策略', 52) + pad('AOV', 9) + 'CPA@30%  CPA@40%  CPA@50%   盈亏平衡ROAS');
for (const [name, value] of Object.entries(strategies)) {
  console.log(
    pad(name, 52) +
      pad('$' + money(value), 9) +
      pad('$' + money(value * MARGINS[0]), 10) +
      pad('$' + money(value * MARGINS[1]), 10) +
      pad('$' + money(value * MARGINS[2]), 10) +
      '   ' + MARGINS.map((m) => money(1 / m)).join(' / ')
  );
}
console.log('');

console.log('=== 敏感度：两件单（假设 20% 订单买 2 件，仅作区间参考） ===');
for (const [name, value] of Object.entries(twoUnit)) {
  console.log(pad(name, 52) + '$' + money(value) + `  （30% 毛利档 CPA 上限 $${money(value * 0.3)}）`);
}
const mixA = strategies['A 锁 $9.90 单变体（?variant=67879858176233）'];
const mixA2 = twoUnit['A 锁 $9.90 两件'];
console.log(
  `  策略 A 混合（80% 单件 + 20% 两件）AOV ≈ $${money(0.8 * mixA + 0.2 * mixA2)}，30% 档 CPA 上限 ≈ $${money((0.8 * mixA + 0.2 * mixA2) * 0.3)}`
);
console.log('');

console.log('=== 预算换算（$20/天，7 天 $140） ===');
for (const [name, value] of Object.entries(strategies)) {
  const cpa40 = value * 0.4;
  console.log(pad(name, 52) + `7 天 $140 在 CPA@40% $${money(cpa40)} 下最多 ${(140 / cpa40).toFixed(1)} 单`);
}
