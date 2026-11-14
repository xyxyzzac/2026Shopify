const fs = require('fs');

const src = 'D:/tiktok-dtc/data/店铺/fix/product.out.json';
const p = JSON.parse(fs.readFileSync(src, 'utf8').replace(/^\uFEFF/, '')).data.product;
let html = p.descriptionHtml;
const before = html;

const reps = [
  [
    'You can choose between a 4-pack and a 2-pack depending on your needs.',
    'This listing is the 4-pack.'
  ],
  [
    'They are available in 2-pack and 4-pack options, with multiple size choices including XS through XXXXL.',
    'They come as a 4-pack, with multiple size choices from XXS through XXXXL.'
  ]
];

for (const [a, b] of reps) {
  if (!html.includes(a)) throw new Error('未匹配: ' + a.slice(0, 40));
  html = html.split(a).join(b);
}

fs.writeFileSync('D:/tiktok-dtc/data/店铺/fix/product.desc.new.html', html, 'utf8');

const mut = `mutation {
  productUpdate(product: { id: "gid://shopify/Product/15454997283049", descriptionHtml: ${JSON.stringify(html)} }) {
    product { id handle updatedAt }
    userErrors { field message }
  }
}
`;
fs.writeFileSync('D:/tiktok-dtc/data/店铺/fix/m_product_desc.graphql', mut, 'utf8');

console.log('2-pack 残留:', (html.match(/2-pack/gi) || []).length);
console.log('字符:', before.length, '->', html.length);



