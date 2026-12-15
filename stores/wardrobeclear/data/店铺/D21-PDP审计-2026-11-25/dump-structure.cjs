const fs = require('fs');
const path = require('path');
const dir = __dirname;
const raw = fs.readFileSync(path.join(dir, 'live-templates__product.json'), 'utf8');
const j = JSON.parse(raw.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, ''));
for (const [sk, sv] of Object.entries(j.sections || {})) {
  console.log('SECTION ' + sk + ' type=' + sv.type + ' blocks=' + (sv.blocks ? Object.keys(sv.blocks).length : 0));
  if (sv.block_order) console.log('  block_order=' + JSON.stringify(sv.block_order));
  if (sv.blocks) {
    for (const [bk, bv] of Object.entries(sv.blocks)) {
      console.log('   block ' + bk + ' type=' + bv.type);
      if (bv.block_order) console.log('     inner_order=' + JSON.stringify(bv.block_order));
      if (bv.blocks) console.log('     inner_blocks=' + Object.keys(bv.blocks).length);
    }
  }
}
console.log('order=' + JSON.stringify(j.order));
