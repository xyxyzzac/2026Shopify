const fs = require('fs');
const path = require('path');
const D = 'C:/Users/zachary.liu/Desktop/6/2026shopify/stores/tz10ag-fj/data/店铺/compare-at-2026-11-28';
let raw = fs.readFileSync(path.join(D, 'live-templates__product.json'), 'utf8');
const i = raw.indexOf('{');
if (i > 0) raw = raw.slice(i);
const j = JSON.parse(raw);
const g = j.sections['main-product'].blocks['group_product_rjwCiM'];
for (const [id, b] of Object.entries(g.blocks || {})) {
  const s = JSON.stringify(b);
  if (/free_shipping_threshold|away from free shipping/.test(s)) {
    console.log('BLOCK id=' + id + ' type=' + b.type + ' order_index=' + g.block_order.indexOf(id));
    console.log((b.settings.liquid || b.settings.html || '').trim());
  }
}
