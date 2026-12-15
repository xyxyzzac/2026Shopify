const fs = require('fs');
const raw = fs.readFileSync(process.argv[2], 'utf8');
const i = raw.indexOf('{');
const j = JSON.parse(raw.slice(i));
const g = j.sections['main-product'].blocks['group_product_rjwCiM'];
for (const k of ['custom_liquid_priceLine', 'custom_liquid_promoBar', 'custom_liquid_trustRows']) {
  console.log('===== ' + k);
  console.log(g.blocks[k].settings.liquid);
}
