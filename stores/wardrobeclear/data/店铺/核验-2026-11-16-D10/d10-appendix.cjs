// 把 d10-summary.json 的 206 国差集生成为 markdown 表格，替换报告里的 <!-- APPENDIX --> 占位
const fs = require('fs'), path = require('path');
const OUT = __dirname;
const ROOT = path.resolve(__dirname, '../../../../..');
const REPORT = path.join(ROOT, 'stores/wardrobeclear/报告/店铺/2026-11-16-D10-可配送国家清单.md');
const s = JSON.parse(fs.readFileSync(path.join(OUT, 'd10-summary.json'), 'utf8'));

const rows = s.onlyInMarketList.map((c, i) => `| ${i + 1} | \`${c.code}\` | ${c.name} | ${(c.markets || []).join(', ')} |`);
const table = [
  `共 **${rows.length}** 个（按国家代码 A→Z）。这些国家在 Markets 里是 ACTIVE，但没有任何配送 zone。`,
  '',
  '| # | code | 国家 | 所在 market |',
  '|---|---|---|---|',
  ...rows,
  '',
  '对照：31 个有 zone 的国家（§1）——`' + s.zoneCountries.map(c => c.code).join(' ') + '`',
].join('\n');

let md = fs.readFileSync(REPORT, 'utf8');
if (!md.includes('<!-- APPENDIX -->')) { console.error('占位符没了，中止'); process.exit(2); }
md = md.replace('<!-- APPENDIX -->', table);
fs.writeFileSync(REPORT, md, 'utf8');
const lines = md.split(/\r?\n/);
console.log('报告已写入：行数=' + lines.length + ' bytes=' + Buffer.byteLength(md, 'utf8'));
console.log('附录行数=' + rows.length + '  首个=' + s.onlyInMarketList[0].code + '  末个=' + s.onlyInMarketList[s.onlyInMarketList.length - 1].code);
