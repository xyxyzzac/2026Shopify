// 拉 Glomyx MAIN 主题里与价格渲染相关的文件，找 compare-at 为什么不显示
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token-glomyx.json'), 'utf8')).access_token;
const SHOP = 'tz10ag-fj.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10`;
const THEME = process.env.THEME_ID || '188964012120';
const out = path.join(__dirname, 'theme-' + THEME);

async function rest(p, opts = {}) {
  const r = await fetch(`${API}${p}`, { ...opts, headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
  if (!r.ok) throw new Error(p + ' HTTP ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.json();
}

async function main() {
  fs.mkdirSync(out, { recursive: true });
  const assets = await rest(`/themes/${THEME}/assets.json?fields=key,size,updated_at`);
  const keys = assets.assets.map((a) => a.key);
  console.log('assets=' + keys.length);
  const hits = keys.filter((k) => /price/i.test(k));
  console.log('price-ish keys(' + hits.length + '):\n  ' + hits.join('\n  '));
  const targets = hits.filter((k) => /\.(liquid|json)$/i.test(k));
  for (const k of targets) {
    const a = await rest(`/themes/${THEME}/assets.json?asset%5Bkey%5D=${encodeURIComponent(k)}`);
    const v = a.asset.value || '';
    fs.writeFileSync(path.join(out, k.replace(/[\\/]/g, '__')), v, 'utf8');
    const lines = v.split(/\r?\n/);
    const hitsL = lines.map((l, i) => [i + 1, l]).filter(([, l]) => /compare_at|compare-at|compareAt/i.test(l));
    if (hitsL.length) {
      console.log(`\n=== ${k} (${lines.length} lines, ${hitsL.length} compare-at hits)`);
      for (const [n, l] of hitsL.slice(0, 25)) console.log(`  :${n} ${l.trim().slice(0, 180)}`);
    }
  }
}
main().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
