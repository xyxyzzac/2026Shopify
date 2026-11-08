const fs = require('fs');

function load(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const re = /\{\s*"data"\s*:/g;
  let m, last = -1;
  while ((m = re.exec(raw))) last = m.index;
  return JSON.parse(raw.slice(last));
}

const nodes = load('D:/tiktok-dtc/data/店铺/尺寸改造/q_all_desc.out.json').data.products.nodes;
const rows = [];
for (const p of nodes) {
  const h = p.descriptionHtml || '';
  const ai = (h.match(/This information is AI generated/gi) || []).length;
  const cmNums = (h.match(/\d+\s*(?:–|-)\s*\d+\s*cm/g) || []).length;
  const chart = h.includes('<h2>Size Chart</h2>');
  const find = h.includes('<h2>Find Your Fit</h2>');
  rows.push({ handle: p.handle, len: h.length, ai, cmNums, chart, find });
}
rows.sort((a, b) => b.ai - a.ai || b.cmNums - a.cmNums);
console.log('handle\tlen\tAI\tcm区间\t旧表\tFindYourFit');
for (const r of rows) {
  if (r.ai || r.cmNums || r.chart || r.find || r.len < 300) {
    console.log(r.handle + '\t' + r.len + '\t' + r.ai + '\t' + r.cmNums + '\t' + r.chart + '\t' + r.find);
  }
}
console.log('--- 汇总 ---');
console.log('含 AI generated 的产品数:', rows.filter((r) => r.ai > 0).length);
console.log('含 cm 区间数字的产品数:', rows.filter((r) => r.cmNums > 0).length);
console.log('含旧 Size Chart 的产品数:', rows.filter((r) => r.chart).length);
console.log('含 Find Your Fit 的产品数:', rows.filter((r) => r.find).length);
console.log('描述 <300 字的产品:', rows.filter((r) => r.len < 300).map((r) => r.handle).join(', '));
