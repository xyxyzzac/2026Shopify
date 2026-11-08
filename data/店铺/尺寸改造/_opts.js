const fs = require('fs');
const t = fs.readFileSync('D:/tiktok-dtc/data/店铺/尺寸改造/q_options.out.json', 'utf8').replace(/^\uFEFF/, '');
const i = t.lastIndexOf('\n{\n  "data"');
const j = JSON.parse(t.slice(i + 1));
for (const k of ['a', 'b', 'c']) {
  const o = j.data[k].options.find((x) => /size/i.test(x.name));
  console.log(k, o ? o.name + ' -> ' + o.values.join(' | ') : 'NO SIZE OPTION');
}
