const fs = require('fs');
const body = fs.readFileSync('D:/tiktok-dtc/data/店铺/fix/faq.body.html', 'utf8').trim();
const q = `mutation {
  pageUpdate(id: "gid://shopify/Page/166767722729", page: { body: ${JSON.stringify(body)}, isPublished: true }) {
    page { id handle title isPublished updatedAt }
    userErrors { field message }
  }
}
`;
fs.writeFileSync('D:/tiktok-dtc/data/店铺/fix/m_page_faq.graphql', q, 'ascii');
console.log('mutation bytes:', q.length, '| body chars:', body.length);
