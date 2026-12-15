const fs = require('fs');
const path = require('path');
const p = path.join(__dirname, '../D21-PDP审计-2026-11-25/recheck-product-json.json');
const j = JSON.parse(fs.readFileSync(p, 'utf8'));
const val = j.asset ? j.asset.value : (j.value || j);
const t = typeof val === 'string' ? JSON.parse(val) : val;
console.log('top keys', Object.keys(t).join(','));
const s = t.sections['main-product'];
console.log('section type', s.type);
console.log('section settings', JSON.stringify(s.settings));
const g = s.blocks['group_product_rjwCiM'];
console.log('group parent type', g.type, 'block_order', JSON.stringify(g.block_order));
for (const id of Object.keys(g.blocks)) {
  const b = g.blocks[id];
  console.log('  block ' + id + ' type=' + b.type + ' settings=' + JSON.stringify(b.settings).slice(0, 220));
}
