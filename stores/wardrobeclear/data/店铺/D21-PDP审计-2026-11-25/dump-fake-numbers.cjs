const fs = require('fs');
const path = require('path');
const dir = __dirname;
const raw = fs.readFileSync(path.join(dir, 'live-templates__product.json'), 'utf8');
const j = JSON.parse(raw.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, ''));
const g = j.sections['main-product'].blocks['group_product_rjwCiM'];
const ids = ['custom_liquid_b6cTB9', 'custom_liquid_JCkTRG', 'custom_liquid_M84j8r', 'product_badges_3qxfaW', 'product_countdown_kTqkaR', 'custom_liquid_WpKrUN'];
for (const id of ids) {
  const b = g.blocks[id];
  console.log('===== ' + id + ' (' + b.type + ')');
  const st = b.settings || {};
  for (const [k, v] of Object.entries(st)) {
    if (typeof v === 'string') {
      const marks = (v.match(/data-(min|max)="[^"]*"|min[\"']?\s*[:=]\s*\d+|max[\"']?\s*[:=]\s*\d+|15,?020|50,?000|30,?500|150|300|500|4|80/g) || []);
      console.log('  ' + k + ' len=' + v.length + ' hits=' + JSON.stringify([...new Set(marks)]).slice(0, 400));
    } else {
      console.log('  ' + k + ' = ' + JSON.stringify(v).slice(0, 120));
    }
  }
}
