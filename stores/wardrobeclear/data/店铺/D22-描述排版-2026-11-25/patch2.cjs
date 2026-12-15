// 修正版补丁：main-product 的媒体块本来就存在（static:true），不能新增，只能改它的 settings
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
const THEME = process.argv[2];
if (!process.argv.includes('--allow-mutations')) { console.log('REFUSED: need --allow-mutations'); process.exit(9); }
console.log('APPROVAL: 董事长 2026-11-25 批「1甲 2不动 3批」；CEO 转派 m01833');

async function getAsset(key) {
  const r = await fetch(`${API}/themes/${THEME}/assets.json?asset%5Bkey%5D=${encodeURIComponent(key)}`, { headers: { 'X-Shopify-Access-Token': tok } });
  const j = await r.json();
  return { status: r.status, value: j.asset ? j.asset.value : null };
}
async function putAsset(key, value) {
  const r = await fetch(`${API}/themes/${THEME}/assets.json`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok },
    body: JSON.stringify({ asset: { key, value } })
  });
  const t = await r.text();
  return { status: r.status, body: t.slice(0, 400) };
}

(async () => {
  const pj = await getAsset('templates/product.json');
  const t = JSON.parse(pj.value);
  const sec = t.sections['main-product'];
  const blk = sec.blocks['main-product'];
  console.log('before_layout=' + blk.settings.desktop_media_layout + ' static=' + blk.static + ' image_size=' + blk.settings.image_size + ' ratio=' + blk.settings.image_ratio);
  blk.settings.desktop_media_layout = 'stacked';
  const res = await putAsset('templates/product.json', JSON.stringify(t, null, 2));
  console.log('put_status=' + res.status + ' body=' + res.body);

  await new Promise((r) => setTimeout(r, 2500));
  const rb = await getAsset('templates/product.json');
  const t2 = JSON.parse(rb.value);
  const b2 = t2.sections['main-product'].blocks['main-product'];
  console.log('readback_layout=' + b2.settings.desktop_media_layout + ' static=' + b2.static);
  console.log('readback_block_order=' + JSON.stringify(t2.sections['main-product'].block_order));

  const ml = await getAsset('sections/main-product.liquid');
  const lines = ml.value.split('\n');
  console.log('readback_liquid_18=' + lines[17].trim());
  console.log('liquid_total_lines=' + lines.length);
  fs.writeFileSync(path.join(__dirname, `patch2-result-${THEME}.json`), JSON.stringify({ layout: b2.settings.desktop_media_layout, liquid18: lines[17].trim(), total: lines.length }, null, 1), 'utf8');
})().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
