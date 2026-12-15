// L1 只读探针 2：抓候选文件正文，定位「国家下拉 / 语言 / 货币」到底谁渲染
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
    if (r.status !== 200) return { status: r.status, body: t };
    const j = JSON.parse(t);
    return { status: 200, value: j.asset ? (j.asset.value !== undefined ? j.asset.value : j.asset.public_url) : null };
  }
  return { status: 429, body: 'rate limited' };
}

const FILES = [
  'layout/theme.liquid',
  'sections/header-group.json',
  'sections/header-e-commerce.liquid',
  'sections/header-inline.liquid',
  'sections/header-menu-bottom.liquid',
  'sections/popover-currencies.liquid',
  'snippets/hdt_currency.liquid',
  'snippets/popover-currencies.liquid',
  'sections/footer.liquid',
  'sections/footer-group.json',
  'locales/en.default.json'
];

(async () => {
  const report = {};
  for (const k of FILES) {
    const r = await asset(k);
    const safe = k.replace(/[\/\\]/g, '__');
    if (r.status === 200 && typeof r.value === 'string') {
      fs.writeFileSync(path.join(OUT, 'asset-' + safe), r.value, 'utf8');
      report[k] = { status: 200, bytes: Buffer.byteLength(r.value, 'utf8'), lines: r.value.split('\n').length };
      console.log(`200 ${k}  ${report[k].bytes}B  ${report[k].lines}行`);
    } else {
      report[k] = { status: r.status, body: String(r.body).slice(0, 200) };
      console.log(`ERR ${k}  status=${r.status}`);
    }
    await sleep(300);
  }
  fs.writeFileSync(path.join(OUT, 'l1-fetch-report.json'), JSON.stringify(report, null, 2), 'utf8');
})().catch(e => { console.error(e); process.exit(1); });
