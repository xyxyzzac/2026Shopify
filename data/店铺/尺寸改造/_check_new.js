const fs = require('fs');
const B = 'D:/tiktok-dtc/data/店铺/尺寸改造/';
const files = {
  A: 'mens-zip-up-hoodie-drawstring-sweatpants-set-2-piece-1729468361476706983',
  B: 'homug-mens-tactical-cargo-pants-4-pack-1732253266243654550',
  C: 'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants'
};
for (const k of Object.keys(files)) {
  const h = fs.readFileSync(B + files[k] + '.new.html', 'utf8');
  console.log('===== ' + k + ' 长度 ' + h.length);
  console.log('-- 接缝处 -------------------------------------------------');
  const i = h.indexOf('</spz-accordion>');
  console.log(JSON.stringify(h.slice(i - 120, i + 160)));
  console.log('-- 尾部 120 -------------------------------------------------');
  console.log(JSON.stringify(h.slice(-160)));
  console.log('-- 非追加部分是否还有 div>This ... (应为 0) -----------------');
  console.log((h.match(/This information is AI generated/gi) || []).length);
}
