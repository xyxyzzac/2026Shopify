
const fs = require('fs'); const path = require('path');
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36' };
const dir = 'stores/tz10ag-fj/data/售后/policy-snapshots/2026-11-14';
fs.mkdirSync(dir, { recursive: true });
function toText(html){
  let h = html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ');
  h = h.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&euro;/g,'EUR').replace(/&#8364;/g,'EUR').replace(/&[a-z]+;/g,' ');
  return h.replace(/\s+/g,' ').trim();
}
function cleanPolicy(t){
  // 去掉开头导航/样式噪音，从最后一个 "Shipping & Delivery" 或 "Last updated" 开始
  const i = t.indexOf('Last updated');
  return i > 0 ? t.slice(Math.max(0, i - 40)) : t;
}
(async () => {
  const targets = [
    ['policies-shipping', 'https://glomyx.com/policies/shipping-policy'],
    ['pages-shipping-delivery', 'https://glomyx.com/pages/shipping-delivery'],
    ['pages-contact-us', 'https://glomyx.com/pages/contact-us'],
    ['homepage', 'https://glomyx.com/'],
  ];
  const meta = { fetchedAt: new Date().toISOString(), tz: 'Asia/Shanghai', results: [] };
  for (const [name, url] of targets) {
    const r = await fetch(url + '?cb=' + Date.now(), { headers: UA, redirect: 'manual' });
    const html = await r.text();
    const txt = toText(html);
    fs.writeFileSync(path.join(dir, name + '.html'), html);
    fs.writeFileSync(path.join(dir, name + '.txt'), name === 'homepage' ? txt.slice(0, 4000) : cleanPolicy(txt).slice(0, 12000));
    meta.results.push({ name, url, status: r.status, loc: r.headers.get('location') || null, htmlLen: html.length, txtLen: txt.length });
    console.log(name, '=>', r.status, 'htmlLen', html.length, 'txtLen', txt.length, 'loc', r.headers.get('location') || '-');
  }
  // 关键事实抽取
  const sp = fs.readFileSync(path.join(dir, 'policies-shipping.txt'), 'utf8');
  const facts = {
    scope_phrase: (sp.match(/We currently ship to Europe[^.]*\./) || [''])[0],
    cost_0_2899: (sp.match(/€0\.01[^:]*:\s*shipping\s*€[\d.]+/) || [''])[0],
    free_ship: (sp.match(/€29\.00 or more\s*:\s*free shipping/) || [''])[0],
    lead_time_row: (sp.match(/Europe[\s\S]{0,80}?10–17/) || [''])[0],
    processing: (sp.match(/processed within \d+ business days[^.]*\./) || [''])[0],
    last_updated: (sp.match(/Last updated:\s*[0-9]+ \w+ [0-9]{4}/) || [''])[0],
  };
  fs.writeFileSync(path.join(dir, 'facts-check.json'), JSON.stringify({ fetchedAt: meta.fetchedAt, facts }, null, 1));
  console.log(JSON.stringify(facts, null, 1));
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 1));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
