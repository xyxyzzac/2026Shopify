const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const SHOP = 'xhj8pg-ir.myshopify.com';
const THEME = '190232166633';
const KEY = 'templates/product.json';
const out = path.join(__dirname, 'recheck-product-json.json');

async function main() {
  const url = `https://${SHOP}/admin/api/2025-10/themes/${THEME}/assets.json?asset%5Bkey%5D=${encodeURIComponent(KEY)}`;
  const r = await fetch(url, { headers: { 'X-Shopify-Access-Token': tok } });
  console.log('http=' + r.status);
  const j = await r.json();
  if (!r.ok) { console.log('ERR ' + JSON.stringify(j).slice(0, 400)); process.exit(2); }
  const c = j.asset.value;
  const lines = c.split('\n');
  const m = c.match(/^\s*\/\*[\s\S]*?\*\//);
  console.log('key=' + j.asset.key + ' size=' + j.asset.size);
  console.log('content_chars=' + c.length + ' sha256=' + crypto.createHash('sha256').update(c, 'utf8').digest('hex'));
  console.log('split_lines=' + lines.length);
  console.log('line1=' + JSON.stringify(lines[0]));
  console.log('line2=' + JSON.stringify(lines[1]));
  if (m) {
    console.log('header_chars=' + m[0].length + ' header_lines=' + m[0].split('\n').length);
    console.log('header_head=' + JSON.stringify(m[0].slice(0, 120)));
    const rest = c.slice(m[0].length).replace(/^\n/, '');
    console.log('after_header_line1=' + JSON.stringify(rest.split('\n')[0]));
    console.log('after_header_total_lines=' + rest.split('\n').length);
  } else {
    console.log('header_chars=0 (no leading block comment)');
  }
  fs.writeFileSync(out, JSON.stringify({ key: j.asset.key, size: j.asset.size, value: c }, null, 2), 'utf8');
  console.log('saved=' + out);
}
main().catch((e) => { console.log('EXC ' + e.message); process.exit(3); });
