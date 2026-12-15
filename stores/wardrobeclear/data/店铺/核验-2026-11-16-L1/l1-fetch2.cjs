// L1 只读探针 4：top-bar 区块、header-inline 的语言/货币入口、主题设置默认值
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = '2024-10';
const THEME = 190093623529;
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function asset(key) {
  const url = `https://${SHOP}/admin/api/${API}/themes/${THEME}/assets.json?asset%5Bkey%5D=${encodeURIComponent(key)}`;
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { headers: { 'X-Shopify-Access-Token': TOKEN } });
    const t = await r.text();
    if (r.status === 429) { await sleep(2500 * (i + 1)); continue; }
    if (r.status !== 200) return { status: r.status, body: t.slice(0, 300) };
    const j = JSON.parse(t);
    return { status: 200, value: j.asset && j.asset.value !== undefined ? j.asset.value : '' };
  }
  return { status: 429, body: 'rate limited' };
}

(async () => {
  const files = ['sections/top-bar.liquid', 'blocks/_currency.liquid', 'config/settings_schema.json', 'sections/header-inline.liquid'];
  const rep = {};
  for (const k of files) {
    const r = await asset(k);
    const name = 'asset-' + k.replace(/[\/\\]/g, '__');
    if (r.status === 200) {
      fs.writeFileSync(path.join(OUT, name), r.value, 'utf8');
      rep[k] = { status: 200, bytes: Buffer.byteLength(r.value, 'utf8'), lines: r.value.split('\n').length };
      console.log('200', k, rep[k].bytes + 'B', rep[k].lines + '行');
    } else {
      rep[k] = { status: r.status, body: r.body };
      console.log('ERR', k, r.status);
    }
    await sleep(300);
  }
  fs.writeFileSync(path.join(OUT, 'l1-fetch2-report.json'), JSON.stringify(rep, null, 2), 'utf8');
})().catch(e => { console.error(e); process.exit(1); });
