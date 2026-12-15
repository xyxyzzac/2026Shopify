// D8 第二遍：全主题精确找 5900 / free_shipping_threshold / 进度条类名，确认"写死 59"的全部出处
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = '2024-10';
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const TOKEN = tok.access_token || tok.accessToken;
const H = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function rest(p) {
  for (let a = 1; a <= 5; a++) {
    const r = await fetch(`https://${SHOP}/admin/api/${API}${p}`, { headers: H });
    if (r.status === 429) { await sleep(20000); continue; }
    const t = await r.text();
    let j = null; try { j = JSON.parse(t); } catch (e) { }
    return { status: r.status, json: j, text: t };
  }
  throw new Error('重试超限');
}

const P = [
  { k: 'n5900', re: /5900/g },
  { k: 'thresh', re: /free_shipping_threshold|shipping_threshold|freeShippingThreshold/gi },
  { k: 'shipcontainer', re: /shipping-container|progress-fill/gi },
  { k: 'freeshipword', re: /free shipping/gi },
];

(async () => {
  const themes = JSON.parse(fs.readFileSync(path.join(OUT, 'd8-themes.json'), 'utf8')).themes;
  const main = themes.find(t => t.role === 'main');
  const assets = await rest(`/themes/${main.id}/assets.json`);
  const keys = assets.json.assets.map(a => a.key).filter(k => /\.(liquid|json|js|css)$/i.test(k));
  console.log('主题', main.id, main.name, '文本资产', keys.length);
  const hits = [];
  for (const k of keys) {
    const r = await rest(`/themes/${main.id}/assets.json?asset[key]=${encodeURIComponent(k)}`);
    if (r.status !== 200 || !r.json?.asset?.value) continue;
    const body = r.json.asset.value;
    const counts = {};
    for (const p of P) { const m = body.match(p.re); if (m) counts[p.k] = m.length; }
    if (Object.keys(counts).length) {
      const ctx = [];
      body.split(/\r?\n/).forEach((line, i) => {
        if (P.some(p => new RegExp(p.re.source, 'i').test(line))) ctx.push({ line: i + 1, text: line.trim().slice(0, 260) });
      });
      hits.push({ key: k, counts, ctx: ctx.slice(0, 10) });
      console.log(`  命中 ${k} ${JSON.stringify(counts)}`);
      if (!fs.existsSync(path.join(OUT, `d8b-${k.replace(/[\\/]/g, '__')}.txt`))) {
        fs.writeFileSync(path.join(OUT, `d8b-${k.replace(/[\\/]/g, '__')}.txt`), body, 'utf8');
      }
    }
    await sleep(200);
  }
  fs.writeFileSync(path.join(OUT, 'd8-shipping-source-scan.json'), JSON.stringify({ measuredAt: new Date().toISOString(), theme: main.id, hits }, null, 2), 'utf8');
  console.log('\n命中文件', hits.length);
  for (const h of hits) {
    console.log(`\n### ${h.key} ${JSON.stringify(h.counts)}`);
    h.ctx.slice(0, 8).forEach(c => console.log(`  :${c.line} ${c.text}`));
  }
})();
