const fs = require('fs');
const path = require('path');

const BASE = 'D:/tiktok-dtc/data/店铺/尺寸改造';
const SEC = {
  A: fs.readFileSync(path.join(BASE, 'section-A-束脚运动裤.html'), 'utf8').trim(),
  B: fs.readFileSync(path.join(BASE, 'section-B-工装裤.html'), 'utf8').trim(),
  C: fs.readFileSync(path.join(BASE, 'section-C-阔腿直筒.html'), 'utf8').trim()
};

const jobs = [
  {
    key: 'A',
    id: 'gid://shopify/Product/15454999970025',
    handle: 'mens-zip-up-hoodie-drawstring-sweatpants-set-2-piece-1729468361476706983',
    dropOldChart: false
  },
  {
    key: 'B',
    id: 'gid://shopify/Product/15455000592617',
    handle: 'homug-mens-tactical-cargo-pants-4-pack-1732253266243654550',
    dropOldChart: false
  },
  {
    key: 'C',
    id: 'gid://shopify/Product/15454997283049',
    handle: 'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants',
    dropOldChart: true
  }
];

for (const j of jobs) {
  let html = fs.readFileSync('D:/tiktok-dtc/data/店铺/backup/' + j.handle + '-desc-before.html', 'utf8');
  const origLen = html.length;

  // 1) 删除违规的旧数值表（C）
  if (j.dropOldChart) {
    const marker = '<h2>Size Chart</h2>';
    const i = html.indexOf(marker);
    if (i < 0) throw new Error('未找到旧 Size Chart: ' + j.handle);
    html = html.slice(0, i).replace(/\s+$/, '');
    console.log(j.key + ' 删除旧 Size Chart: ' + (origLen - html.length) + ' 字符');
  }

  // 2) 删除 AI generated
  const aiRe = /\s*<div>\s*This information is AI generated\s*<\/div>/g;
  const aiHits = (html.match(aiRe) || []).length;
  html = html.replace(aiRe, '');
  html = html.replace(/\s*This information is AI generated\s*/g, '\n');
  const aiLeft = (html.match(/This information is AI generated/gi) || []).length;
  if (aiLeft !== 0) throw new Error('AI generated 未删净: ' + j.handle + ' 剩 ' + aiLeft);

  // 3) 追加新板块
  html = html.replace(/\s*$/, '') + '\n' + SEC[j.key] + '\n';

  // 4) 自检
  const cmHits = (html.match(/cm\b/g) || []).length;
  const badChart = html.includes('<h2>Size Chart</h2>');
  const hasFind = html.includes('<h2>Find Your Fit</h2>');
  const hasPh = html.includes('<!-- SIZE CHART PLACEHOLDER: 工厂确认后填入 -->');
  const hasAi = /This information is AI generated/i.test(html);
  const waistTable = /<td>\s*<strong>(?:XXS|XS|S|M|L|XL|XXL|XXXL|XXXXL)<\/strong>\s*<\/td>/.test(html);
  console.log(
    j.key + ' | 长度 ' + origLen + ' -> ' + html.length +
    ' | AI删除 ' + aiHits + ' | cm出现 ' + cmHits +
    ' | FindYourFit ' + hasFind + ' | 占位注释 ' + hasPh +
    ' | 旧表 ' + badChart + ' | AI残留 ' + hasAi + ' | 尺码行 ' + waistTable
  );
  if (!hasFind || !hasPh || badChart || hasAi || waistTable) throw new Error('自检失败: ' + j.handle);

  fs.writeFileSync(path.join(BASE, j.handle + '.new.html'), html, 'utf8');

  const mut = `mutation {
  productUpdate(product: { id: "${j.id}", descriptionHtml: ${JSON.stringify(html)} }) {
    product { id handle updatedAt descriptionHtml }
    userErrors { field message }
  }
}
`;
  fs.writeFileSync(path.join(BASE, 'm_' + j.key + '.graphql'), mut, 'utf8');
  console.log('  写出 m_' + j.key + '.graphql');
}
