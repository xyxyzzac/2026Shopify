const fs = require('fs');
const path = require('path');
const p = process.argv[2];
const raw = fs.readFileSync(p, 'utf8');
const i = raw.indexOf('{');
const j = JSON.parse(raw.slice(i));
const g = j.sections['main-product'].blocks['group_product_rjwCiM'];
console.log('ORDER(' + g.block_order.length + ')');
for (const k of g.block_order) {
  const b = g.blocks[k];
  const s = JSON.stringify(b.settings);
  console.log(k + ' | ' + b.type + ' | len=' + s.length + ' | ' + s.slice(0, 220).replace(/\n/g, ' '));
}
const media = j.sections['main-product'].blocks['main-product'];
console.log('MEDIA settings: ' + JSON.stringify(media.settings));
const tabs = j.sections['tabs'];
console.log('TABS blocks: ' + JSON.stringify(Object.keys(tabs.blocks)));
