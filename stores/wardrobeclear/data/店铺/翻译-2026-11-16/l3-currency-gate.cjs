// L3-c 按 CEO 要求：货币按钮门槛从「国家数 > 1」改成「不同币种数 > 1」
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const REST = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10';
const THEME = '190232166633';
const KEY = 'snippets/hdt_currency.liquid';
const H = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };

const OLD = `    {%- if cur_seen != '' and localization.available_countries.size > 1 -%}`;
const NEW = `    {%- assign cur_arr = cur_seen | split: ',' -%}
    {%- assign cur_count = cur_arr.size -%}
    {%- if cur_seen != '' -%}{%- assign cur_count = cur_count | minus: 1 -%}{%- endif -%}
    {%- if cur_count > 1 -%}`;

(async () => {
  const g = await fetch(`${REST}/themes/${THEME}/assets.json?asset%5Bkey%5D=${KEY}`, { headers: H });
  const gj = await g.json();
  const before = gj.asset.value;
  if (before.includes('cur_count > 1')) { console.log('已经是新门槛，跳过'); return; }
  const n = before.split(OLD).length - 1;
  if (n !== 1) { console.error('旧门槛出现 ' + n + ' 次，中止'); process.exit(2); }
  const after = before.replace(OLD, NEW);
  if (!after.includes('cur_count > 1')) { console.error('替换后找不到新门槛'); process.exit(2); }

  const p = await fetch(`${REST}/themes/${THEME}/assets.json`, { method: 'PUT', headers: H, body: JSON.stringify({ asset: { key: KEY, value: after } }) });
  const pj = await p.json();
  if (p.status !== 200 || pj.errors) { console.error('写失败', JSON.stringify(pj).slice(0, 300)); process.exit(1); }
  console.log('写入 OK', p.status);

  // 隔 2 秒重读（上次踩过缓存坑）
  await new Promise(r => setTimeout(r, 2500));
  const rb = await fetch(`${REST}/themes/${THEME}/assets.json?asset%5Bkey%5D=${KEY}`, { headers: H });
  const rj = await rb.json();
  const v = rj.asset.value;
  const checks = [
    ['含 cur_count > 1', v.includes('cur_count > 1')],
    ['旧门槛已消失', !v.includes('localization.available_countries.size > 1')],
    ['仍用 available_languages', v.includes('localization.available_languages')],
    ['无 ?country=', !/\?country=/.test(v)],
  ];
  for (const [l, ok] of checks) console.log(`${ok ? 'OK ' : 'FAIL'} ${l}`);
  fs.writeFileSync(path.join(__dirname, 'l3-currency-gate.json'), JSON.stringify({ at: new Date().toISOString(), theme: THEME, key: KEY, beforeBytes: Buffer.byteLength(before), afterBytes: Buffer.byteLength(v), checks: checks.map(([l, ok]) => ({ l, ok })), updated_at: rj.asset.updated_at }, null, 1), 'utf8');
  if (!checks.every(([, ok]) => ok)) process.exit(3);
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
