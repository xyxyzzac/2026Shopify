const fs = require('fs');
const path = require('path');
const dir = __dirname;
const raw = fs.readFileSync(path.join(dir, 'live-templates__product.json'), 'utf8');
const stripped = raw.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '');
console.log('header_stripped=' + (raw.length - stripped.length) + ' chars');
const j = JSON.parse(stripped);

function walk(node, depth, out) {
  for (const [k, v] of Object.entries(node)) {
    const t = v && v.type;
    if (t) {
      out.push({ id: k, type: t, depth, blockOrder: v.block_order || null, settings: v.settings || {}, nblocks: v.blocks ? Object.keys(v.blocks).length : 0 });
    }
    if (v && v.blocks) walk(v.blocks, depth + 1, out);
  }
}

const found = [];
// template-level sections
for (const [sk, sv] of Object.entries(j.sections || {})) {
  if (sv.type) found.push({ id: sk, type: sv.type, depth: 0, blockOrder: sv.block_order || null, settings: sv.settings || {}, nblocks: sv.blocks ? Object.keys(sv.blocks).length : 0 });
  if (sv.blocks) walk(sv.blocks, 1, found);
}

const interesting = found.filter((f) => /custom-liquid|_custom-liquid|badges|countdown|trust-badge|delivery|medias|buy-button/.test(f.type));
for (const f of interesting) {
  console.log('---');
  console.log('id=' + f.id + ' type=' + f.type + ' depth=' + f.depth + ' nblocks=' + f.nblocks);
  if (f.blockOrder) console.log('  block_order=' + JSON.stringify(f.blockOrder));
  for (const [k, v] of Object.entries(f.settings)) {
    const s = typeof v === 'string' ? v : JSON.stringify(v);
    console.log('  ' + k + '=' + s.replace(/\\n/g, ' ⏎ ').slice(0, 200));
  }
}

const sec = j.sections['main'] || j.sections[Object.keys(j.sections)[0]];
console.log('=== main section block_order ===');
console.log(JSON.stringify(sec.block_order, null, 0));
console.log('=== section id ===');
console.log(Object.keys(j.sections).join(','));
