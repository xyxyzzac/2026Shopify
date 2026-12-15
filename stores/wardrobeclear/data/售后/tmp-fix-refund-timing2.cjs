// 退款到账口径统一 · 第二遍（2026-11-27）
// 只处理仍在用的操作性文件；带日期的日报（11-09/11-12/11-13/11-15 日报）不动，保留历史原貌。
const fs = require('fs');
const path = require('path');

const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify/stores/wardrobeclear/报告/售后';
const files = [
  'SOP.md',
  '回复模板总览-2026-11-13.md',
  '2026-11-15-D4-退款拒付处置SOP.md',
  '2026-11-15-D3-回信模板库v2.md',
];

const pairs = [
  // 英文先做（长句在前，避免被短规则截断）
  ['Your bank may need another 3–5 business days to post the credit to your statement',
   'Your bank may take up to 7 business days to post the credit to your statement'],
  ['Your bank or card issuer may need another 3–5 business days to post the credit to your statement',
   'Your bank or card issuer may take up to 7 business days to post the credit to your statement'],
  ['Your bank may need 3–5 business days to post it',
   'Your bank may take up to 7 business days to post it'],
  ['your bank may need another 3–5 business days to show the credit on your statement',
   'your bank may take up to 7 business days to show the credit on your statement'],
  // 中文长句
  ['银行可能还需要 3–5 个工作日入账', '退款最多再需 7 个工作日到账（以发卡行记账时间为准）'],
  ['之后银行可能还需要 3–5 个工作日入账', '退款发出后，最多再需 7 个工作日到账（以发卡行记账时间为准）'],
  ['银行另 3–5 个工作日', '银行入账 up to 7 business days'],
  ['银行 3–5 个工作日入账说明', '银行 up to 7 business days 入账说明'],
  ['退款发起 +3–5 个工作日', '退款发起 + up to 7 business days'],
];

let grand = 0;
for (const f of files) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) { console.log(`MISSING ${f}`); continue; }
  let s = fs.readFileSync(p, 'utf8');
  let n = 0;
  for (const [from, to] of pairs) {
    const before = s;
    s = s.split(from).join(to);
    if (s !== before) {
      n += before.split(from).length - 1;
      console.log(`  ${f}: "${from.slice(0, 40)}..." -> ok`);
    }
  }
  if (n > 0) fs.writeFileSync(p, s, 'utf8');
  console.log(`${f}: ${n} 处`);
  grand += n;
}
console.log(`TOTAL ${grand}`);
