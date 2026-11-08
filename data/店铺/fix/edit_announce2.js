const fs = require('fs');
const P = 'D:/tiktok-dtc/data/店铺/fix/theme-copy/sections/header-group.json';
const raw = fs.readFileSync(P, 'utf8');
const m = raw.match(/^(\s*\/\*[\s\S]*?\*\/\r?\n?)/);
const header = m ? m[1] : '';
const obj = JSON.parse(raw.slice(header.length));

const TARGET = 'Enjoy Free Express Shipping on orders over $30';
let changed = 0;

for (const key of Object.keys(obj.sections)) {
  if (!/^announcement/.test(key)) continue;
  const blocks = obj.sections[key].blocks || {};
  for (const bk of Object.keys(blocks)) {
    const cur = blocks[bk].settings && blocks[bk].settings.text;
    if (typeof cur !== 'string') continue;
    console.log('block', bk, '当前:', JSON.stringify(cur));
    if (/Free standard shipping on orders over S\$110/i.test(cur)) {
      blocks[bk].settings.text = '&nbsp;' + TARGET;
      changed++;
      console.log('  -> 改成:', TARGET);
    }
  }
}

if (changed !== 1) throw new Error('匹配到 ' + changed + ' 条，预期 1 条');

fs.writeFileSync(P, header + JSON.stringify(obj, null, 2) + '\n', 'utf8');
console.log('done');
