const fs = require('fs');
const path = require('path');
const dir = __dirname;
const ls = fs.readFileSync(path.join(dir, 'live-templates__product.json'), 'utf8').split('\n');
const pats = ['counter-text', 'sales-count', 'people adding to cart', 'items sold this month', '10\u201317 business', 'content_devivery', 'Selling fast', 'live-viewers-count', 'HURRY UP', 'free_shipping_threshold'];
for (const q of pats) {
  const hits = [];
  ls.forEach((l, i) => { if (l.includes(q)) hits.push(i + 1); });
  console.log(q + ' -> ' + JSON.stringify(hits));
}
console.log('total_lines=' + ls.length);
