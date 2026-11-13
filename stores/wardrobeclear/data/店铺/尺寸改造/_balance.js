const fs = require('fs');
const B = 'D:/tiktok-dtc/data/店铺/尺寸改造/';
const files = {
  A: 'mens-zip-up-hoodie-drawstring-sweatpants-set-2-piece-1729468361476706983',
  B: 'homug-mens-tactical-cargo-pants-4-pack-1732253266243654550',
  C: 'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants'
};
function count(h, tag) {
  return (h.match(new RegExp('<' + tag + '\\b', 'g')) || []).length + '/' + (h.match(new RegExp('</' + tag + '>', 'g')) || []).length;
}
for (const k of ['A', 'B', 'C']) {
  const before = fs.readFileSync('D:/tiktok-dtc/data/店铺/backup/' + files[k] + '-desc-before.html', 'utf8');
  const after = fs.readFileSync(B + files[k] + '.new.html', 'utf8');
  console.log(k, 'div before', count(before, 'div'), 'after', count(after, 'div'), '| table', count(after, 'table'), '| tr', count(after, 'tr'), '| section', count(after, 'section'));
}
