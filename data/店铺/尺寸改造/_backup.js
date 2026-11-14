// 备份原描述到 data/店铺/backup/<handle>-desc-before.html，并打印结构摘要
const fs = require('fs');
const path = require('path');

const raw = fs.readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '');
const idx = raw.lastIndexOf('\n{\n  "data"');
const j = JSON.parse(raw.slice(idx + 1));
const root = j.data;

const outDir = 'D:/tiktok-dtc/data/店铺/backup';
fs.mkdirSync(outDir, { recursive: true });

for (const key of Object.keys(root)) {
  const p = root[key];
  if (!p) { console.log(key, 'NULL'); continue; }
  const html = p.descriptionHtml || '';
  const file = path.join(outDir, p.handle + '-desc-before.html');
  fs.writeFileSync(file, html, 'utf8');
  console.log('=== ' + key + ' | ' + p.handle);
  console.log('  长度:', html.length, '| AI generated 次数:', (html.match(/This information is AI generated/gi) || []).length);
  console.log('  文件:', file);
  console.log('  尾部 200 字:', JSON.stringify(html.slice(-200)));
  console.log('  开头 200 字:', JSON.stringify(html.slice(0, 200)));
}
