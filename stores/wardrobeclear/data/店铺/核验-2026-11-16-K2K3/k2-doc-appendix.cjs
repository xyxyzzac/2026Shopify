// 把 k2-delete-plan.json 的 206 条删除项生成为 markdown 表，替换 K2 变更单里的占位
const fs = require('fs'), path = require('path');
const OUT = __dirname;
const ROOT = path.resolve(__dirname, '../../../../..');
const DOC = path.join(ROOT, 'stores/wardrobeclear/变更单/2026-11-16-K2-Markets收紧至31国变更单.md');
const plan = JSON.parse(fs.readFileSync(path.join(OUT, 'k2-delete-plan.json'), 'utf8'));
const rows = plan.drop.map((r, i) => `| ${i + 1} | \`${r.code}\` | ${r.name} | \`${r.id.replace('gid://shopify/MarketRegionCountry/', '…/')}\` |`);
const table = ['| # | code | 国家 | region id |', '|---|---|---|---|', ...rows].join('\n');
let md = fs.readFileSync(DOC, 'utf8');
if (!md.includes('<!-- DROPLIST -->')) { console.error('占位没了，中止'); process.exit(2); }
md = md.replace('<!-- DROPLIST -->', table + '\n\n共 **' + plan.dropCount + '** 条；保留 **' + plan.keepCount + '** 条。');
fs.writeFileSync(DOC, md, 'utf8');
console.log('K2 变更单：行数=' + md.split(/\r?\n/).length + ' bytes=' + Buffer.byteLength(md, 'utf8') + ' 附录行=' + rows.length);
