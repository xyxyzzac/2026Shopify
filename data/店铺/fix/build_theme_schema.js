const fs = require('fs');
const D = 'D:/tiktok-dtc/data/店铺/fix/';
const scan = JSON.parse(fs.readFileSync(D + 'theme_scan.out.json', 'utf8').replace(/^\uFEFF/, '')).data.theme.files.nodes;

const targets = [
  'sections/footer.liquid',
  'sections/header-e-commerce.liquid',
  'sections/header-inline.liquid',
  'sections/header-menu-bottom.liquid'
];

const files = [];
for (const t of targets) {
  const node = scan.find(f => f.filename === t);
  if (!node) throw new Error('找不到文件 ' + t);
  let c = node.body.content;
  const before = c;

  // 1) 页头 schema 默认值里的假地址/假邮箱/假电话整块替换
  c = c.replace(
    /<span>Address: 1234 Fashion Street, Suite 567,<br\/?> New York, NY 10001<\/span><span>Email: <b>info@fashionshop\.com<\/b><\/span><span>Phone: <b>\(212\) 555-1234<\/b><\/span>/g,
    '<span>Email: <b>support@wardrobeclear.com</b></span>'
  );
  // 2) 页脚 schema 默认值
  c = c.replace(
    /<p>Address:1234<\/p>\s*<p>Fashion Street, Suite 567,New York, NY<\/p>\s*<p>Email:info@fashionshop\.com<\/p>\s*<p>Phone:\(212\)555-1234<\/p>/g,
    '<p>Email:support@wardrobeclear.com</p>'
  );
  // 3) 兜底：任何残留的假邮箱 / 假电话 / 假街道
  c = c.replace(/info@fashionshop\.com/g, 'support@wardrobeclear.com');
  c = c.replace(/\(212\)\s*555-1234/g, '');
  c = c.replace(/1234 Fashion Street, Suite 567/g, '');
  // 4) demo 站链接
  c = c.replace(/https:\/\/demo-ecomus-global\.myshopify\.com\/pages\/contact-1/g, '/pages/contact');

  if (c === before) throw new Error('没有发生替换: ' + t);
  files.push({ filename: t, body: { type: 'TEXT', value: c } });

  const junk = /fashionshop|1234 Fashion|555-1234|demo-ecomus/.test(c);
  console.log(t, '| len', before.length, '->', c.length, '| 残留:', junk ? 'YES' : 'none');
}

const gqlFiles = files.map(f => `{filename: ${JSON.stringify(f.filename)}, body: {type: TEXT, value: ${JSON.stringify(f.body.value)}}}`).join("\n    ");
const mut = `mutation {
  themeFilesUpsert(themeId: "gid://shopify/OnlineStoreTheme/189955801321", files: [
    ${gqlFiles}
  ]) {
    upsertedThemeFiles { filename }
    userErrors { filename message }
  }
}
`;
// 用 GraphQL 变量风格更稳，但内联也可；文件很大，写 UTF-8
fs.writeFileSync(D + 'm_theme_schema.graphql', mut, 'utf8');
console.log('mutation 字节:', mut.length);


