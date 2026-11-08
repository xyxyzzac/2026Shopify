const fs = require('fs');
const D = 'D:/tiktok-dtc/data/店铺/fix/';
const prod = JSON.parse(fs.readFileSync(D + 'product.out.json', 'utf8').replace(/^\uFEFF/, '')).data.product;

// ---------- 1. 尺码表（写进商品描述） ----------
const rows = [
  ['XXS', '61–66', '24–26', '86–91', '34–36', '71', '28.0'],
  ['XS',  '66–71', '26–28', '91–97', '36–38', '71', '28.0'],
  ['S',   '71–76', '28–30', '97–102', '38–40', '74', '29.0'],
  ['M',   '76–81', '30–32', '102–107', '40–42', '75', '29.5'],
  ['L',   '81–86', '32–34', '107–112', '42–44', '76', '30.0'],
  ['XL',  '86–94', '34–37', '112–117', '44–46', '76', '30.0'],
  ['XXL', '94–102', '37–40', '117–124', '46–49', '77', '30.5'],
  ['XXXL','102–109', '40–43', '124–132', '49–52', '77', '30.5'],
  ['XXXXL','109–117', '43–46', '132–140', '52–55', '79', '31.0']
];

const table = `<h2>Size Chart</h2>
<p>Measurements are taken with the garment laid flat and relaxed. Allow 1–3 cm (0.4–1.2 in) variation between pieces.</p>
<table>
<thead><tr><th>Size</th><th>Waist</th><th>Hips</th><th>Inseam</th></tr></thead>
<tbody>
${rows.map(r => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]} cm (${r[2]} in)</td><td>${r[3]} cm (${r[4]} in)</td><td>${r[5]} cm (${r[6]} in)</td></tr>`).join('\n')}
</tbody>
</table>
<p><strong>How to measure</strong></p>
<ul>
<li><strong>Waist</strong> — measure the elastic waistband relaxed, then double it.</li>
<li><strong>Hips</strong> — measure across the widest part of the seat, then double it.</li>
<li><strong>Inseam</strong> — measure from the crotch seam down to the hem.</li>
</ul>
<p>If you are between two sizes, choose the larger size. Still unsure? Email support@wardrobeclear.com with your waist and hip measurement and we will confirm the right size before you order.</p>`;

let html = prod.descriptionHtml;
if (html.includes('Size Chart')) throw new Error('描述里已有尺码表，停止以免重复');
html = html + '\n' + table;

const descMut = `mutation {
  productUpdate(product: { id: "gid://shopify/Product/15454997283049", descriptionHtml: ${JSON.stringify(html)} }) {
    product { id handle updatedAt }
    userErrors { field message }
  }
}
`;
fs.writeFileSync(D + 'm_sizechart.graphql', descMut, 'utf8');

// ---------- 2. 价格：USD 19.99 × 1.281547 = 25.60 SGD ----------
const SGD = 25.60;
const variants = prod.variants.nodes.map(v => `{id: ${JSON.stringify(v.id)}, price: "25.60"}`).join('\n      ');
const priceMut = `mutation {
  productVariantsBulkUpdate(productId: "gid://shopify/Product/15454997283049", variants: [
      ${variants}
  ]) {
    productVariants { id price }
    userErrors { field message }
  }
}
`;
fs.writeFileSync(D + 'm_price.graphql', priceMut, 'utf8');

console.log('尺码表行数:', rows.length, '| 描述字符:', prod.descriptionHtml.length, '->', html.length);
console.log('变体数:', prod.variants.nodes.length, '| 新价:', SGD, 'SGD (USD 19.99 @ 1.281547)');
console.log('旧价出现次数(19.99):', prod.variants.nodes.filter(v => v.price === '19.99').length);
