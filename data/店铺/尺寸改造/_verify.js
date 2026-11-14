const fs = require('fs');

function load(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const re = /\{\s*"data"\s*:/g;
  let m, last = -1;
  while ((m = re.exec(raw))) last = m.index;
  return JSON.parse(raw.slice(last));
}

const VERIFY = load('D:/tiktok-dtc/data/店铺/尺寸改造/q_verify.out.json').data;
const BEFORE = load('D:/tiktok-dtc/data/店铺/尺寸改造/q_desc_before.out.json').data;

const name = { a: 'A 束脚/运动裤', b: 'B 工装裤', c: 'C 阔腿/直筒' };

for (const k of ['a', 'b', 'c']) {
  const p = VERIFY[k];
  const beforeHtml = BEFORE[k].descriptionHtml;
  const h = p.descriptionHtml || '';
  const lines = [];
  lines.push('===== ' + name[k] + ' | ' + p.handle);
  lines.push('  id: ' + p.id + ' | status: ' + p.status + ' | updatedAt: ' + p.updatedAt);
  lines.push('  title 未变: ' + (p.title === BEFORE[k].title) + ' | ' + p.title);
  lines.push('  变体数: ' + p.variantsCount.count + ' | 价格: ' + p.priceRangeV2.minVariantPrice.amount + '-' + p.priceRangeV2.maxVariantPrice.amount + ' ' + p.priceRangeV2.minVariantPrice.currencyCode);
  lines.push('  选项: ' + p.options.map((o) => o.name + '=' + o.values.join('/')).join(' ; '));
  lines.push('  描述长度: ' + beforeHtml.length + ' -> ' + h.length);
  lines.push('  [1] 含 Find Your Fit: ' + h.includes('<h2>Find Your Fit</h2>'));
  lines.push('  [2] 含占位注释: ' + h.includes('<!-- SIZE CHART PLACEHOLDER: 工厂确认后填入 -->'));
  lines.push('  [3] AI generated 次数: ' + (h.match(/This information is AI generated/gi) || []).length);
  lines.push('  [4] 旧 Size Chart 标题: ' + h.includes('<h2>Size Chart</h2>'));
  lines.push('  [5] 含具体尺码数字行: ' + /<td>\s*<strong>(XXS|XS|S|M|L|XL|XXL|XXXL|XXXXL)<\/strong>\s*<\/td>/.test(h));
  lines.push('  [6] cm 出现: ' + JSON.stringify((h.match(/[0-9][^<>]{0,12}cm\b/g) || []).join(' | ')));
  lines.push('  [7] 原有正文仍在（前 200 字一致）: ' + (h.slice(0, 200) === beforeHtml.slice(0, 200)));
  console.log(lines.join('\n'));
}

// 全店扫描：还有哪些产品描述里有 AI generated 或数值尺码表
const all = load('D:/tiktok-dtc/data/店铺/尺寸改造/q_products.out.json').data.products.nodes;
console.log('\n产品总数: ' + all.length);
