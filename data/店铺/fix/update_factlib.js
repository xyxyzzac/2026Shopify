const fs = require('fs');
const P = 'D:/tiktok-dtc/产品事实库/fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants.md';
let md = fs.readFileSync(P, 'utf8');
const before = md;
const reps = [
  [
    '- SKU / 变体：**120 个变体**，14 个颜色组合 × 9 个尺码（XXS/XS/S/M/L/XL/XXL/XXXL/XXXXL）。',
    '- SKU / 变体：**207 个变体**，23 个颜色组合 × 9 个尺码（XXS/XS/S/M/L/XL/XXL/XXXL/XXXXL）。\n  > 更正（2026-11-08）：此前统计为 120 个是 `variants(first: 120)` 截断所致，真实 `variantsCount` = 207。'
  ],
  [
    '  - 其中 `Dark gray + rose red + light gray + black` 只有 3 个尺码（XXS/XS/S），其余 13 个颜色各有 9 个尺码。[Shopify 后台]',
    '  - 每个颜色组合均为 9 个尺码。[Shopify 后台]'
  ],
  [
    '- 售价 / 划线价：**19.99 SGD**，无 compareAtPrice（即无划线价）。价格区间 19.99–19.99，单一价。[Shopify 后台]',
    '- 售价 / 划线价：**25.60 SGD**（= USD 19.99 × 1.2815 汇率，老板 2026-11-08 确认定价为 USD 19.99）。无 compareAtPrice（无划线价），207 个变体全部同价。[Shopify 后台]'
  ],
  [
    '- 尺码表（单位 cm/in，含测量方法）：**后台没有，描述里也没有尺码表**（`desc_audit.txt` 第 1 行为 `tables=0 sizeHint=false`）。**待老板补充**：腰围、臀围、裤长、腿围，及测量基准（平铺/环绕）。',
    '- 尺码表：⚠️ 2026-11-08 已按**行业通行版型推算**写入商品描述（9 个尺码 × 腰围/臀围/内长，cm + in，含测量方法）。**这不是实物实测值**，必须用实物量一遍校准，否则尺码纠纷会上升。原始数据记在 `data\\店铺\\fix\\build_sizechart_price.js`。'
  ],
  [
    '- **R5 价格与价值感不匹配（中）**：4 条装 19.99 SGD（每条约 5 SGD）。',
    '- **R5 价格与价值感不匹配（中）**：4 条装 25.60 SGD ≈ USD 19.99（每条约 USD 5）。'
  ]
];
let n = 0;
for (const [a, b] of reps) {
  if (!md.includes(a)) { console.log('未匹配:', a.slice(0, 50)); continue; }
  md = md.split(a).join(b); n++;
}
fs.writeFileSync(P, md, 'utf8');
console.log('替换成功:', n, '/', reps.length, '| 字符:', before.length, '->', md.length);
console.log('120 残留:', md.includes('120 个变体'), '| 19.99 SGD 残留:', md.includes('19.99 SGD（每条约'));
