const fs = require('fs');
const path = require('path');
const dir = __dirname;
const imgs = JSON.parse(fs.readFileSync(path.join(dir, 'images-list.json'), 'utf8'));
const v = JSON.parse(fs.readFileSync(path.join(dir, 'variants.json'), 'utf8')).data.productByIdentifier.variants.nodes;
const used = new Set(v.filter((x) => x.image).map((x) => x.image.url.split('?')[0]));
const sizes = {};
for (const im of imgs) {
  const k = im.w + 'x' + im.h;
  sizes[k] = (sizes[k] || 0) + 1;
}
console.log('sizes=' + JSON.stringify(sizes));
const unattached = imgs.filter((im) => !used.has(im.url.split('?')[0]));
console.log('unattached=' + unattached.length + ' -> ' + unattached.map((im) => '#' + im.pos + ' ' + im.w + 'x' + im.h).join(', '));
console.log('altEmpty=' + imgs.filter((im) => !im.alt).length + '/' + imgs.length);
const ratios = imgs.map((im) => (im.w / im.h).toFixed(3));
console.log('ratios=' + JSON.stringify([...new Set(ratios)]));
