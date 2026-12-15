// D6 事实库币种全库校准：只把「售价 / 划线价」行里的 SGD 标注改成 USD，数字一个不动
// 每条留痕：原「X SGD / Y SGD」作废
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../../../../..'); // → 2026shopify
const FL = path.join(ROOT, 'stores/wardrobeclear/产品事实库');
const OUT = __dirname;

const skuFiles = fs.readdirSync(FL).filter(f => f.endsWith('.md') && !f.startsWith('_'));
const records = [];
let changedFiles = 0;
let changedLines = 0;

for (const f of skuFiles) {
  const p = path.join(FL, f);
  const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
  let touched = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!/^-\s*售价[:：]/.test(line)) continue;
    if (!/SGD/.test(line)) continue;
    if (/作废/.test(line)) continue;                 // 已校正过，跳过
    const tokens = [...line.matchAll(/(\d+(?:\.\d+)?)\s*SGD/g)].map(m => m[0]);
    const after = line.replace(/SGD/g, 'USD') +
      '　*（CEO 已批 · 11-15 校正；原「' + tokens.join(' / ') + '」作废——店铺币种为 USD，只改币种标注、价格数字未动）*';
    // 数字一致性自检：把币种词去掉后，数字序列必须完全相同
    const numBefore = (line.match(/\d+(?:\.\d+)?/g) || []).join(',');
    const numAfter = (line.replace(/SGD/g, 'USD').match(/\d+(?:\.\d+)?/g) || []).join(',');
    if (numBefore !== numAfter) throw new Error(`数字被改动！${f}:${i + 1}\n before=${numBefore}\n after =${numAfter}`);
    records.push({ file: f, line: i + 1, before: line.trim(), after: after.trim(), tokens });
    lines[i] = after;
    touched = true;
    changedLines++;
  }
  if (touched) { fs.writeFileSync(p, lines.join('\n'), 'utf8'); changedFiles++; }
}

// _索引.md：全部价目区（`- X SGD — 标题`）同步改，并在小节标题下留一条总留痕
const idxPath = path.join(FL, '_索引.md');
const idxLines = fs.readFileSync(idxPath, 'utf8').split(/\r?\n/);
let idxChanged = 0;
let headingAt = -1;
for (let i = 0; i < idxLines.length; i++) {
  if (/^##\s*全部价目/.test(idxLines[i])) { headingAt = i; break; }
}
for (let i = 0; i < idxLines.length; i++) {
  const line = idxLines[i];
  if (/^-\s*\d+(?:\.\d+)?\s*SGD\s*—/.test(line)) {
    idxLines[i] = line.replace(/\bSGD\b/, 'USD');
    idxChanged++;
  }
}
if (idxChanged > 0 && headingAt >= 0) {
  const note = '> 币种 2026-11-15 全库校正：本小节原为 `X SGD`，已统一改 `X USD`（数字未动）。原值留档见 `报告\\店铺\\2026-11-15-D6-事实库币种全库校准.md`。';
  idxLines.splice(headingAt + 1, 0, '', note);
}
fs.writeFileSync(idxPath, idxLines.join('\n'), 'utf8');

const summary = {
  measuredAt: new Date().toISOString(),
  skuFilesTotal: skuFiles.length,
  changedFiles,
  changedLines,
  index: { path: '_索引.md', changedEntries: idxChanged, noteInserted: idxChanged > 0 },
  records,
};
fs.writeFileSync(path.join(OUT, 'currency-fix-summary.json'), JSON.stringify(summary, null, 2), 'utf8');
console.log(`SKU 文件 ${skuFiles.length} 个，改动 ${changedFiles} 个文件 / ${changedLines} 行；_索引.md 改 ${idxChanged} 条`);
for (const r of records.slice(0, 3)) console.log(`  ${r.file.slice(0, 30)}:${r.line} ${r.before}  →  USD`);
