const fs = require('fs');
const raw = fs.readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '');
const j = JSON.parse(raw.slice(raw.indexOf('{')));
const ps = j.data.products.nodes;
console.log('count', ps.length, 'hasNext', j.data.products.pageInfo.hasNextPage);
const strip = h => (h || '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|h\d|tr|div)>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
ps.forEach((p, i) => {
  const v = p.variants.nodes;
  const prices = [...new Set(v.map(x => x.price))].join('/');
  const cap = [...new Set(v.map(x => x.compareAtPrice))].join('/');
  console.log(`${i + 1}\t${p.status}\t${p.handle}\t${p.title}\t${p.productType}\t${p.vendor}\tvar=${v.length}\tprice=${prices}\tcap=${cap}\timg=${p.images.nodes.length}\tmf=${p.metafields.nodes.length}\tdescLen=${(p.descriptionHtml || '').length}/${strip(p.descriptionHtml).length}\tcreated=${p.createdAt}`);
});
fs.writeFileSync('products_text.json', JSON.stringify(ps.map(p => ({ ...p, descText: strip(p.descriptionHtml), descriptionHtml: undefined })), null, 1));
