const fs = require('fs');
function load(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const re = /\{\s*"data"\s*:/g;
  let m, last = -1;
  while ((m = re.exec(raw))) last = m.index;
  return JSON.parse(raw.slice(last));
}
const nodes = load('D:/tiktok-dtc/data/店铺/尺寸改造/q_price.out.json').data.products.nodes;
const want = [
  'mens-zip-up-hoodie-drawstring-sweatpants-set-2-piece-1729468361476706983',
  'homug-mens-tactical-cargo-pants-4-pack-1732253266243654550',
  'homug-mens-windproof-warm-tactical-cargo-pants-for-outdoors-1731640525806539670',
  'homug-mens-tactical-sport-pants-soft-shell-fleece-cargo-trousers-1731407336453673878',
  'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants',
  '4-packfall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpantsthickened-version-a0mn',
  '4-packfall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants-d845',
  'oversized-thermal-fleece-drawstring-winter-daily-mens-sweatpants',
  'cotton-linen-wide-leg-pants-for-men-women-summer-comfort-219378434976',
  'leopard-print-casual-trousers-with-side-pockets-1732456197372351207-nlts',
  'cotton-2-piece-all-over-leopard-print-streetwear-set'
];
for (const h of want) {
  const p = nodes.find((n) => n.handle === h);
  if (!p) { console.log('MISSING ' + h); continue; }
  const size = p.options.find((o) => /size/i.test(o.name));
  console.log(p.priceRangeV2.minVariantPrice.amount + '\t' + p.variantsCount.count + '\t' + (size ? size.values.join('/') : '无尺码') + '\t' + h);
}
