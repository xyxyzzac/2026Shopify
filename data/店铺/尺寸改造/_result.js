const fs = require('fs');

function load(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const re = /\{\s*"data"\s*:/g;
  let m, last = -1;
  while ((m = re.exec(raw))) last = m.index;
  if (last < 0) throw new Error('未找到 data 节点: ' + file);
  return JSON.parse(raw.slice(last));
}

const j = load(process.argv[2]);
const u = j.data.productUpdate;
console.log('handle:', u.product.handle);
console.log('updatedAt:', u.product.updatedAt);
console.log('userErrors:', JSON.stringify(u.userErrors));
const h = u.product.descriptionHtml || '';
console.log('descriptionHtml 长度(回读):', h.length);
console.log('Find Your Fit:', h.includes('<h2>Find Your Fit</h2>'));
console.log('占位注释:', h.includes('<!-- SIZE CHART PLACEHOLDER: 工厂确认后填入 -->'));
console.log('AI generated 次数:', (h.match(/This information is AI generated/gi) || []).length);
console.log('旧 Size Chart 标题:', h.includes('<h2>Size Chart</h2>'));
console.log('末尾:', JSON.stringify(h.slice(-140)));
