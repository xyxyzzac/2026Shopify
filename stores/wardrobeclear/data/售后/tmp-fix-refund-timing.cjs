// 一次性口径修正：银行到账时间统一 "up to 7 business days"（董事长 2026-11-27）
// 只改 stores/wardrobeclear/data/售后/templates/**/*.md 里的到账表述
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, 'templates');
const CN = [
  [/（银行可能还需要\s*3[–\-]\s*5\s*个工作日入账）/g, '（退款最多再需 7 个工作日到账，以发卡行记账为准）'],
  [/；银行可能还需要\s*3[–\-]\s*5\s*个工作日入账/g, '；退款最多再需 7 个工作日到账（以发卡行记账时间为准）'],
  [/银行可能还需要\s*3[–\-]\s*5\s*个工作日入账/g, '退款最多再需 7 个工作日到账（以发卡行记账时间为准）'],
];
const EN = /([Yy]our bank(?: or card issuer)? may) need another 3[–\-]5 business days(?: to post (?:the credit|it))?(?: to your statement)?/g;

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}
const rel = (f) => path.relative(path.join(__dirname, '..', '..', '..', '..'), f);
let total = 0;
for (const f of walk(root)) {
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  let n = 0;
  for (const [re, to] of CN) {
    s = s.replace(re, () => { n++; return to; });
  }
  s = s.replace(EN, (m, head) => { n++; return `${head} take up to 7 business days to post the credit to your statement`; });
  if (s !== before && n > 0) {
    fs.writeFileSync(f, s, 'utf8');
    console.log(`改 ${n} 处  ${rel(f)}`);
    total += n;
  }
}
console.log('总改', total, '处');
for (const f of walk(root)) {
  fs.readFileSync(f, 'utf8').split(/\r?\n/).forEach((l, i) => {
    if (/3[–\-]5\s*(?:个工作日|business days)/.test(l)) console.log(`残留  ${rel(f)}:${i + 1}: ${l.trim()}`);
  });
}
