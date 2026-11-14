const fs = require('fs');
const ps = JSON.parse(fs.readFileSync('products_full.json', 'utf8'));
const idx = process.argv.slice(2).map(Number);
for (const i of idx) {
  const p = ps[i - 1];
  console.log('==========', i, p.handle);
  console.log('TITLE:', p.title, '| tags:', JSON.stringify(p.tags), '| type:', p.productType, '| vendor:', p.vendor);
  console.log('OPTIONS:', JSON.stringify(p.options));
  console.log('METAFIELDS:', JSON.stringify(p.metafields.nodes));
  const v = p.variants.nodes;
  const byPrice = {};
  v.forEach(x => { const k = x.price + '|' + x.compareAtPrice; byPrice[k] = (byPrice[k] || 0) + 1; });
  console.log('PRICE GROUPS:', JSON.stringify(byPrice));
  const skus = v.map(x => x.sku).filter(Boolean);
  console.log('SKUs:', skus.length, 'unique', new Set(skus).size, 'sample', skus.slice(0, 4).join(', '));
  const inv = v.map(x => x.inventoryQuantity);
  console.log('INV: min', Math.min(...inv), 'max', Math.max(...inv), 'sum', inv.reduce((a, b) => a + b, 0), 'zeroOrNeg', inv.filter(x => x <= 0).length);
  // price by first option value
  const priceByOpt = {};
  v.forEach(x => { x.selectedOptions.forEach(o => { const k = o.name + '=' + o.value; (priceByOpt[k] = priceByOpt[k] || new Set()).add(x.price); }); });
  const multi = Object.entries(priceByOpt).filter(([k, s]) => s.size === 1 && new Set(v.map(x => x.price)).size > 1).map(([k, s]) => k + ':' + [...s][0]);
  if (new Set(v.map(x => x.price)).size > 1) console.log('PRICE BY OPTION (single-priced values):', multi.join(' ; '));
  console.log('IMAGES:', p.images.nodes.length, p.images.nodes.slice(0, 3).map(x => x.url).join(' '));
  console.log('DESC:\n' + p.descText);
}

