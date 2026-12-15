// patch3：把副本 main-product 媒体块的 desktop_media_layout 设成指定值（默认 thumbnail_left）
// 用法：node patch3.cjs <themeId> [--layout=thumbnail_left] --allow-mutations
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
const THEME = process.argv[2];
const layoutArg = process.argv.find((a) => a.startsWith('--layout='));
const LAYOUT = layoutArg ? layoutArg.split('=')[1] : 'thumbnail_left';
if (!process.argv.includes('--allow-mutations')) { console.log('REFUSED: need --allow-mutations'); process.exit(9); }
console.log('APPROVAL: 董事长 2026-11-25 批「1甲 2不动 3批」；CEO 复核结论 m01922（stacked 无 case 分支 → 回 thumbnail_left）');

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
  return { status: r.status, body: t.slice(0, 300) };
}

(async () => {
  const pj = await getAsset('templates/product.json');
  const t = JSON.parse(pj.value);
  const blk = t.sections['main-product'].blocks['main-product'];
  const before = blk.settings.desktop_media_layout;
  console.log('before_layout=' + before + ' -> target=' + LAYOUT);
  if (before === LAYOUT) {
    console.log('NOOP: 已是目标值，不写');
  } else {
    blk.settings.desktop_media_layout = LAYOUT;
    const res = await putAsset('templates/product.json', JSON.stringify(t, null, 2));
    console.log('put_status=' + res.status + ' body=' + res.body);
  }
  await new Promise((r) => setTimeout(r, 2500));
  const rb = await getAsset('templates/product.json');
  const t2 = JSON.parse(rb.value);
  const b2 = t2.sections['main-product'].blocks['main-product'];
  console.log('readback_layout=' + b2.settings.desktop_media_layout);
  console.log('readback_static=' + b2.static + ' ratio=' + b2.settings.image_ratio + ' image_size=' + b2.settings.image_size);
  console.log('readback_block_order=' + JSON.stringify(t2.sections['main-product'].block_order));
  const ml = await getAsset('sections/main-product.liquid');
  const lines = ml.value.split('\n');
  const widthIdx = lines.findIndex((l) => l.includes('--pr-media-width'));
  const widthLine = widthIdx >= 0 ? `${widthIdx + 1}: ${lines[widthIdx].trim()}` : '(NOT FOUND)';
  console.log('readback_liquid_pr_media_width=' + widthLine);
  console.log('liquid_total_lines=' + lines.length);
  fs.writeFileSync(path.join(__dirname, `patch3-result-${THEME}-${LAYOUT}.json`), JSON.stringify({ theme: THEME, layout: b2.settings.desktop_media_layout, prMediaWidthLine: widthLine, total: lines.length }, null, 1), 'utf8');
})().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
