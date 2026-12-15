// 往 报告/待老板确认.md 追加一条（CEO 2026-11-16 要求：EUR/GBP/CAD 近似价未实测，暂不动）
// 用 fs 写 UTF-8，避免 PowerShell Get-Content/Set-Content 的 GBK 编码坑。
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..', '..', '..');
const FILE = path.join(ROOT, 'stores', 'wardrobeclear', '报告', '待老板确认.md');

const MARK = '## 2026-11-16 00:55 运营补登';
let body = fs.readFileSync(FILE, 'utf8');
const beforeLines = body.split(/\r?\n/).length;
if (body.includes(MARK)) { console.log('已存在，跳过追加'); process.exit(0); }
if (!body.endsWith('\n')) body += '\n';

const add = [
  '',
  '---',
  '',
  MARK + '（1 条：政策页非 USD 近似价 · 页面既有文案，未实测）',
  '',
  '> 来源：CEO 2026-11-16 群内要求（K3 变更单硬护栏讨论时提出）；证据 `stores\\wardrobeclear\\data\\店铺\\核验-2026-11-15-D1\\text-policies_shipping_policy.txt:35-40`，两处表面原文存 `stores\\wardrobeclear\\data\\店铺\\核验-2026-11-16-K2K3\\k3-originals.json`。',
  '',
  '| # | 问题 | 代价（为什么现在要记） | 级别 |',
  '|---|---|---|---|',
  '| **P-近似价** | `/policies/shipping-policy` 与 `/pages/shipping-policy` 正文里有三行**非 USD 近似价**：EUR €6.49 / 满 €27.49、GBP £5.49 / 满 £23.49、CAD C$9.49 / 满 C$40.99（两处表面各命中 1 次，正文 `:35-40` 段）。这三行**从未实测过**——D1 五国实测（US/CA/UK/SG/DE）结账出的都是 USD，这三组换算值没有任何一次真实结账核对。 | 口径只认 USD 两档（$0.01–29.99 → $6.99、≥$30 → $0，`docs\\当前口径.md`）。这三行是**页面既有文案、非本次改动新增**；金额段落一旦被动过一个字符，就说不清「当时页面上写的是什么」。K3 已加硬护栏「除 §1 外逐字不动」，所以**本次不碰**，只登记。 | 🟡 · **页面既有文案，未实测，暂不动** |',
  '',
  '> 后续动作（不在本单范围）：若要做多币种，需按币种各自实测一遍结账费率，再决定保留或删掉这三行；在那之前客服/投放不得引用这三组数字。',
  ''
].join('\n');

body += add;
fs.writeFileSync(FILE, body, 'utf8');
const afterLines = fs.readFileSync(FILE, 'utf8').split(/\r?\n/).length;
console.log('追加完成：' + beforeLines + ' 行 → ' + afterLines + ' 行，bytes=' + fs.statSync(FILE).size);
