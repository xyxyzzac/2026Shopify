const fs = require('fs');
const ps = JSON.parse(fs.readFileSync('products_text.json', 'utf8'));
const vs = JSON.parse(fs.readFileSync('variants_all.json', 'utf8'));
const by = {};
vs.forEach(v => (by[v.product.handle] = by[v.product.handle] || []).push(v));
ps.forEach(p => { p.variants = { nodes: by[p.handle] || [] }; });
fs.writeFileSync('products_full.json', JSON.stringify(ps, null, 1));
console.log(ps.map((p, i) => (i + 1) + ':' + p.variants.nodes.length).join(' '));
