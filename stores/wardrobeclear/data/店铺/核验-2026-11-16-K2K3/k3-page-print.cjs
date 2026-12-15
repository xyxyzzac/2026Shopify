// 打印 Page shipping-policy 里含 worldwide 的段落原文（用于 K3 精确替换）
const fs = require('fs'), path = require('path');
const OUT = __dirname;
const raw = JSON.parse(fs.readFileSync(path.join(OUT, 'k3-pages-raw.json'), 'utf8'));
const pg = raw.data.pages.nodes.find(p => p.handle === 'shipping-policy');
console.log('page id=' + pg.id + '  title=' + pg.title + '  bodyLen=' + pg.body.length);
fs.writeFileSync(path.join(OUT, 'k3-page-shipping-raw.html'), pg.body, 'utf8');
const lines = pg.body.replace(/\r/g, '').split('\n');
lines.forEach((s, i) => { if (/worldwide/i.test(s)) console.log(':' + (i + 1) + '  ' + s); });
console.log('\n--- 前 8 行 ---');
lines.slice(0, 8).forEach((s, i) => console.log(':' + (i + 1) + '  ' + s.slice(0, 200)));
