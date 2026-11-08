// 检查 AI generated 出现形式 + 是否已有尺码块
const fs = require('fs');
const files = [
  'mens-zip-up-hoodie-drawstring-sweatpants-set-2-piece-1729468361476706983',
  'homug-mens-tactical-cargo-pants-4-pack-1732253266243654550',
  'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants'
];
for (const h of files) {
  const html = fs.readFileSync('D:/tiktok-dtc/data/店铺/backup/' + h + '-desc-before.html', 'utf8');
  console.log('===== ' + h);
  const re = /This information is AI generated/g;
  let m;
  while ((m = re.exec(html))) {
    console.log('  ctx: ' + JSON.stringify(html.slice(Math.max(0, m.index - 60), m.index + 50)));
  }
  console.log('  <h2>Size Chart</h2> :', html.includes('<h2>Size Chart</h2>'));
  console.log('  <table :', (html.match(/<table/g) || []).length);
  console.log('  cm 数字片段:', JSON.stringify((html.match(/\d+\s*[–-]\s*\d+\s*cm/g) || []).slice(0, 5)));
}
