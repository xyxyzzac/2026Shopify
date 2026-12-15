// 找 compare-at 隐藏/空值的主题侧原因：settings.pick_mode + JS 更新逻辑 + 页面模板
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token-glomyx.json'), 'utf8')).access_token;
const SHOP = 'tz10ag-fj.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10`;
const THEME = process.env.THEME_ID || '188964012120';
const out = path.join(__dirname, 'theme-' + THEME);

async function get(key) {
  const r = await fetch(`${API}/themes/${THEME}/assets.json?asset%5Bkey%5D=${encodeURIComponent(key)}`, { headers: { 'X-Shopify-Access-Token': tok } });
  if (!r.ok) return null;
  return (await r.json()).asset.value || '';
}

async function main() {
  fs.mkdirSync(out, { recursive: true });
  const sd = await get('config/settings_data.json');
  if (sd) {
    fs.writeFileSync(path.join(out, 'config__settings_data.json'), sd, 'utf8');
    const m = sd.match(/"pick_mode"\s*:\s*"([^"]*)"/);
    console.log('pick_mode=' + (m ? m[1] : 'NOT FOUND'));
    const m2 = sd.match(/"currency_code_enabled"\s*:\s*(true|false)/);
    console.log('currency_code_enabled=' + (m2 ? m2[1] : 'NOT FOUND'));
    const m3 = sd.match(/"price_varies_style"\s*:\s*"([^"]*)"/);
    console.log('price_varies_style=' + (m3 ? m3[1] : 'NOT FOUND'));
  }

  // 页面模板：product.json 用了哪些价格块
  const pt = await get('templates/product.json');
  if (pt) {
    fs.writeFileSync(path.join(out, 'templates__product.json'), pt, 'utf8');
    const j = JSON.parse(pt);
    const secs = Object.keys(j.sections || {});
    console.log('template sections=' + secs.join(','));
    for (const s of secs) {
      const b = j.sections[s].blocks || {};
      const ids = Object.entries(b).filter(([, v]) => /price/i.test(v.type || '')).map(([k, v]) => k + ':' + v.type);
      if (ids.length) console.log(`  ${s} price blocks: ${ids.join(' | ')}`);
    }
  }

  // 主题 JS 里谁更新 compare-at
  const assets = await (await fetch(`${API}/themes/${THEME}/assets.json?fields=key`, { headers: { 'X-Shopify-Access-Token': tok } })).json();
  const jsKeys = assets.assets.map((a) => a.key).filter((k) => /\.js$/i.test(k) && !/\.min\.js$/i.test(k));
  console.log('js assets=' + jsKeys.length);
  let hitFiles = 0;
  for (const k of jsKeys) {
    const v = await get(k);
    if (!v) continue;
    if (/compare-at|compare_at|compareAt/i.test(v)) {
      hitFiles++;
      fs.writeFileSync(path.join(out, k.replace(/[\\/]/g, '__')), v, 'utf8');
      const lines = v.split(/\r?\n/);
      const hits = lines.map((l, i) => [i + 1, l]).filter(([, l]) => /compare-at|compare_at|compareAt/i.test(l));
      console.log(`\n=== ${k} (${lines.length} lines, ${hits.length} hits)`);
      for (const [n, l] of hits.slice(0, 12)) console.log(`  :${n} ${l.trim().slice(0, 170)}`);
    }
  }
  console.log('\njs files with compare-at = ' + hitFiles);
}
main().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
