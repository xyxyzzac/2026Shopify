const fs = require('fs');
const path = require('path');
const dir = __dirname;
const j = JSON.parse(fs.readFileSync(path.join(dir, 'variants.json'), 'utf8'));
const p = j.data.productByIdentifier;
console.log('optionNames=' + JSON.stringify(p.options.map((o) => o.name)));
const v = p.variants.nodes;
console.log('variantCount=' + v.length);
const optVals = (kw) => {
  const o = p.options.find((x) => x.name.toLowerCase().includes(kw));
  return o ? o.values : [];
};
const colors = optVals('color');
const sizes = optVals('size');
console.log('colors=' + colors.length + ' sizes=' + sizes.length + ' [' + sizes.join(',') + ']');
const prices = [...new Set(v.map((x) => x.price))];
console.log('prices=' + JSON.stringify(prices) + ' availableForSale=' + v.filter((x) => x.availableForSale).length + '/' + v.length);
const withImg = v.filter((x) => x.image);
console.log('variantsWithImage=' + withImg.length + ' distinctImages=' + new Set(withImg.map((x) => x.image.id)).size);
const byColor = {};
for (const x of v) {
  const co = x.selectedOptions.find((o) => o.name.toLowerCase().includes('color'));
  const c = co ? co.value : '(none)';
  byColor[c] = byColor[c] || new Set();
  if (x.image) byColor[c].add(x.image.id);
}
const miss = colors.filter((c) => !byColor[c] || byColor[c].size === 0);
const multi = colors.filter((c) => byColor[c] && byColor[c].size > 1);
console.log('imagePerColor: exactly1=' + colors.filter((c) => byColor[c] && byColor[c].size === 1).length + ' multi=' + multi.length + ' none=' + miss.length);
if (miss.length) console.log('NO_IMAGE=[' + miss.join(' | ') + ']');
if (multi.length) console.log('MULTI=[' + multi.join(' | ') + ']');
const colorImgMap = {};
for (const c of colors) colorImgMap[c] = byColor[c] ? [...byColor[c]] : [];
fs.writeFileSync(path.join(dir, 'color-image-map.json'), JSON.stringify(colorImgMap, null, 1), 'utf8');
