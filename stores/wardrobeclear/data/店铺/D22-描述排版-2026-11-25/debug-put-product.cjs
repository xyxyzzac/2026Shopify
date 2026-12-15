const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
const THEME = process.argv[2];

(async () => {
  const b = fs.readFileSync(path.join(__dirname, `theme-${THEME}-product.json.before`), 'utf8');
  const t = JSON.parse(b);
  const sec = t.sections['main-product'];
  console.log('section keys=' + Object.keys(sec).join(','));
  console.log('blocks keys=' + Object.keys(sec.blocks).join(','));
  for (const k of Object.keys(sec.blocks)) {
    console.log('  block ' + k + ' type=' + sec.blocks[k].type);
  }
  console.log('block_order=' + JSON.stringify(sec.block_order));
  console.log('main-product block=' + JSON.stringify(sec.blocks['main-product']));

  // 重试 PUT，打印错误体
  sec.blocks['main-product'] = {
    type: '_product-medias',
    settings: { desktop_media_layout: 'stacked', mobile_media_layout: 'thumbnails', image_ratio: 'adapt_image', image_size: true }
  };
  const val = JSON.stringify(t, null, 2);
  const r = await fetch(`${API}/themes/${THEME}/assets.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok },
    body: JSON.stringify({ asset: { key: 'templates/product.json', value: val } })
  });
  const txt = await r.text();
  console.log('put_status=' + r.status);
  console.log('put_body=' + txt.slice(0, 600));
  fs.writeFileSync(path.join(__dirname, `put-result-${r.status}.json`), txt, 'utf8');
})().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
