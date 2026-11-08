const fs = require('fs');
const path = 'D:/tiktok-dtc/产品事实库/_索引.md';
const raw = fs.readFileSync('D:/tiktok-dtc/data/店铺/products.json', 'utf8').replace(/^\uFEFF/, '');
const j = JSON.parse(raw);
const built = new Set(['fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants']);

const rows = j.products.map((p, i) => {
  const status = p.status === 'ACTIVE' ? '上架' : p.status;
  const price = p.priceMin === p.priceMax ? `${p.priceMin}` : `${p.priceMin}–${p.priceMax}`;
  const sold = '0'; // 全店订单数 = 0（ordersCount EXACT 0），无法按销量排序
  const flag = built.has(p.handle) ? '✅ 已建档' : '⬜ 未建档';
  const title = String(p.title).replace(/\|/g, '\\|');
  return `| ${i + 1} | \`${p.handle}\` | ${title} | ${price} | ${status} | ${sold} | ${flag} |`;
});

const out = [
  '# 产品事实库 · 索引（35 个 SKU）',
  '',
  '> 数据来源：`data\\店铺\\products.json`（2026-11-08 拉取，`productCount: 35`）。',
  '> **90 天销量一栏全部为 0**：店铺 `ordersCount(limit: null)` 返回 `{count: 0, precision: "EXACT"}`，即全店历史订单为 0，没有销量可排序。',
  '> 价格单位：**SGD**（店铺唯一结算币种）。',
  '',
  '| # | handle | 标题 | 价格 | 状态 | 90 天销量 | 建档 |',
  '|---|---|---|---|---|---|---|',
  ...rows,
  '',
  `**合计**：${j.products.length} 个 SKU，已建档 ${[...built].length} 个。`,
  '',
  '## 排序建议（因 0 单，替代"按销量排序"）',
  '1. 本批只按要求建档 1 个（`fall-winter-...-sweatpants`）。',
  '2. 后续若扩量，建议顺序：有真实广告消耗的 SKU → 图片数 ≥6 且描述含尺码表的 SKU → 其余。',
  '3. `desc_audit.txt` 里 5 个 SKU 的描述内嵌图数为 0（第 8、15、19、21、22 行），建档优先级应排最后。',
  ''
].join('\n');

fs.writeFileSync(path, out, 'utf8');
console.log('rows:', rows.length, 'bytes:', out.length);
