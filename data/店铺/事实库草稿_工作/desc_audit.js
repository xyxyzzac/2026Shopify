const fs = require('fs');
const raw = fs.readFileSync('products_raw.json', 'utf8').replace(/^\uFEFF/, '');
const ps = JSON.parse(raw.slice(raw.indexOf('{'))).data.products.nodes;
const out = [];
ps.forEach((p, i) => {
  const h = p.descriptionHtml || '';
  const imgs = [...h.matchAll(/<img[^>]*src="([^"]+)"/gi)].map(m => m[1]);
  const tables = (h.match(/<table/gi) || []).length;
  const sizeWords = /size\s*chart|灏虹爜|cm\b|inch|\bin\b\)/i.test(h);
  out.push(`${i + 1}\t${p.handle}\timgs=${imgs.length}\ttables=${tables}\tsizeHint=${sizeWords}\t${imgs.slice(0, 8).join(' ')}`);
});
fs.writeFileSync('desc_audit.txt', out.join('\n'));
fs.writeFileSync('desc_raw_8_10.html', [8, 10].map(i => `<!-- ${i} -->\n` + ps[i - 1].descriptionHtml).join('\n\n'));

