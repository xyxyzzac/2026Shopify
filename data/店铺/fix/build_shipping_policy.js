const fs = require('fs');

const src = 'D:/tiktok-dtc/data/店铺/fix/shipping_policy.orig.html';
const oldHtml = fs.readFileSync(src, 'utf8');

const newDest = `<p><strong>Where We Ship</strong><br>We currently ship to <strong>Singapore</strong> and the <strong>United States</strong>. If your country is not offered at checkout, we are not able to ship there yet. Delivery times may vary due to customs processing and local postal services in the destination country.</p>`;

const newFee = `<p><strong>Shipping Rates</strong></p>
<ul>
<li><strong>Singapore</strong> — Standard S$6.00, Express S$15.00. Free Standard shipping on orders of S$110.00 or more.</li>
<li><strong>United States</strong> — Standard S$8.00, Express S$25.00. Free Standard shipping on orders of S$110.00 or more.</li>
</ul>
<p>All prices and charges are in Singapore dollars (SGD). The exact shipping options available for your address are shown at checkout before you pay.</p>`;

let out = oldHtml;
let n1 = 0, n2 = 0;

out = out.replace(/<p[^>]*>\s*<strong[^>]*>\s*Worldwide Shipping\s*<\/strong>[\s\S]*?<\/p>/i, () => { n1++; return newDest; });
out = out.replace(/<p[^>]*>\s*<strong>\s*Express Fee\s*<\/strong>\s*<\/p>[\s\S]*?(?:<\/div>\s*){3}/i, () => { n2++; return newFee; });

if (n1 !== 1) throw new Error('目的国段落匹配数 = ' + n1);
if (n2 !== 1) throw new Error('费率表段落匹配数 = ' + n2);

fs.writeFileSync('D:/tiktok-dtc/data/店铺/fix/shipping_policy.new.html', out, 'utf8');

const mut = `mutation {
  pageUpdate(id: "gid://shopify/Page/167011746025", page: { body: ${JSON.stringify(out)} }) {
    page { id handle isPublished updatedAt }
    userErrors { field message }
  }
}
`;
fs.writeFileSync('D:/tiktok-dtc/data/店铺/fix/m_page_shipping.graphql', mut, 'ascii');

console.log('chars:', oldHtml.length, '->', out.length);
console.log('Worldwide Shipping 残留 :', out.includes('Worldwide Shipping'));
console.log('USD 假费率残留        :', out.includes('USD$9.99') || out.includes('USD$30'));
console.log('SGD 真实费率写入       :', out.includes('S$8.00') && out.includes('S$25.00') && out.includes('S$110.00'));
