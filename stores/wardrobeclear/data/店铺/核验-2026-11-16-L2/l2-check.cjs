// L2 现状核对：直接读副本两个 snippet，看写入是否落地
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const REST = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10';
const THEME = '190232166633';
(async () => {
  for (const key of ['snippets/hdt_currency.liquid', 'snippets/popover-currencies.liquid']) {
    const r = await fetch(`${REST}/themes/${THEME}/assets.json?asset%5Bkey%5D=${key}`, { headers: { 'X-Shopify-Access-Token': TOKEN } });
    const j = await r.json();
    const v = j.asset ? j.asset.value : '';
    const lines = v.split('\n').length;
    console.log(`\n=== ${key} | HTTP ${r.status} | ${lines}行 | ${Buffer.byteLength(v)}B | updated_at=${j.asset ? j.asset.updated_at : 'n/a'}`);
    console.log('  popover-languages:', v.includes('popover-languages'), '| popover-countries:', v.includes('popover-countries'), '| language_code:', v.includes('name="language_code"'), '| ?country=:', /\?country=/.test(v));
    fs.writeFileSync(path.join(__dirname, 'now-' + path.basename(key) + '.txt'), v, 'utf8');
  }
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
