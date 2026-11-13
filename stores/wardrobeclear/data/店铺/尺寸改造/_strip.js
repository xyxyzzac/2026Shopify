// 从 shopify CLI 输出中剥离 progress 行，取最后一个 JSON 对象
const fs = require('fs');

function extract(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const idx = raw.lastIndexOf('\n{\n  "data"');
  const start = idx >= 0 ? idx + 1 : raw.indexOf('{');
  const text = raw.slice(start);
  return JSON.parse(text);
}

const file = process.argv[2];
const j = extract(file);
const nodes = j.data.products.nodes;
for (const p of nodes) {
  console.log(p.id.replace('gid://shopify/Product/', '') + '\t' + p.handle + '\t' + (p.variantsCount ? p.variantsCount.count : ''));
}
console.log('total ' + nodes.length);
