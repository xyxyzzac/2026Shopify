// D8 前置：只读扫主题资产，定位 $59 免运文案与 12-26/3-6 天时效文案的出处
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

async function rest(urlPath) {
  for (let a = 1; a <= 5; a++) {
    const r = await fetch(`https://${SHOP}/admin/api/${API}${urlPath}`, { headers: H });
    if (r.status === 429 || r.status === 430) { console.log('  限流', r.status, '等待 20s'); await sleep(20000); continue; }
    const text = await r.text();
    let j = null;
    try { j = JSON.parse(text); } catch (e) { }
    return { status: r.status, json: j, text };
  }
  throw new Error('重试超限 ' + urlPath);
}

const PATTERNS = [
  { key: 'away_from_free', re: /away from free shipping/gi },
  { key: 'over_59', re: /orders over \$?59/gi },
  { key: 'dollar59', re: /\$59(?:\.0+)?\b/g },
  { key: 'delivery_12_26', re: /12\s*-\s*26\s*days/gi },
  { key: 'delivery_3_6', re: /3\s*-\s*6\s*days/gi },
  { key: 'estimate_delivery', re: /Estimate delivery times/gi },
  { key: 'free_over_30', re: /free (express )?shipping on orders over \$?30/gi },
];

(async () => {
  const themes = await rest('/themes.json');
  if (themes.status !== 200) { console.log('themes HTTP', themes.status, themes.text.slice(0, 300)); return; }
  const list = themes.json.themes;
  fs.writeFileSync(path.join(OUT, 'd8-themes.json'), JSON.stringify({ measuredAt: new Date().toISOString(), themes: list }, null, 2), 'utf8');
  console.log('主题数', list.length);
  for (const t of list) console.log(`  id=${t.id} role=${t.role} name=${t.name} updated=${t.updated_at}`);

  const target = list.find(t => t.role === 'main') || list[0];
  console.log('\n扫描主题:', target.id, target.name, target.role);
  const assets = await rest(`/themes/${target.id}/assets.json`);
  if (assets.status !== 200) { console.log('assets HTTP', assets.status, assets.text.slice(0, 300)); return; }
  const keys = assets.json.assets.map(a => a.key).filter(k => /\.(liquid|json|js|css)$/i.test(k));
  fs.writeFileSync(path.join(OUT, 'd8-asset-keys.json'), JSON.stringify({ themeId: target.id, total: assets.json.assets.length, scanned: keys.length, keys }, null, 2), 'utf8');
  console.log('资产总数', assets.json.assets.length, '待扫文本文件', keys.length);

  const hits = [];
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    let r;
    try { r = await rest(`/themes/${target.id}/assets.json?asset[key]=${encodeURIComponent(k)}`); } catch (e) { console.log('  跳过', k, e.message); continue; }
    if (r.status !== 200 || !r.json || !r.json.asset || typeof r.json.asset.value !== 'string') { continue; }
    const body = r.json.asset.value;
    const found = {};
    for (const p of PATTERNS) {
      const m = body.match(p.re);
      if (m) found[p.key] = m.length;
    }
    if (Object.keys(found).length) {
      // 抓每次命中的上下文行
      const ctx = [];
      const lines = body.split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (PATTERNS.some(p => new RegExp(p.re.source, 'i').test(line))) {
          ctx.push({ line: idx + 1, text: line.trim().slice(0, 300) });
        }
      });
      hits.push({ key: k, size: body.length, hash: r.json.asset.public_url || null, counts: found, ctx: ctx.slice(0, 12) });
      console.log(`  命中 ${k}  ${JSON.stringify(found)}`);
      fs.writeFileSync(path.join(OUT, `d8-asset-${k.replace(/[\\/]/g, '__')}.txt`), body, 'utf8');
    }
    await sleep(250);
  }
  fs.writeFileSync(path.join(OUT, 'd8-theme-hits.json'), JSON.stringify({ measuredAt: new Date().toISOString(), theme: { id: target.id, name: target.name, role: target.role }, hits }, null, 2), 'utf8');
  console.log('\n命中文件数', hits.length);
  for (const h of hits) {
    console.log(`\n### ${h.key}`);
    h.ctx.forEach(c => console.log(`  :${c.line} ${c.text}`));
  }
})();
