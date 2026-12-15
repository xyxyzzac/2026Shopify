// 在指定主题里 grep 变量名（默认 pr-media-width），输出 文件:行号:原文 + 使用上下文
// 用法：node grep-asset.cjs <themeId> [--needle=pr-media-width] [--exts=.css,.liquid,.js]
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
const THEME = process.argv[2];
const needleArg = process.argv.find((a) => a.startsWith('--needle='));
const NEEDLE = needleArg ? needleArg.split('=')[1] : 'pr-media-width';
const extsArg = process.argv.find((a) => a.startsWith('--exts='));
const EXTS = (extsArg ? extsArg.split('=')[1] : '.css,.liquid').split(',').map((s) => s.trim());

async function listKeys() {
  const out = [];
  let url = `${API}/themes/${THEME}/assets.json?limit=250`;
  while (url) {
    const r = await fetch(url, { headers: { 'X-Shopify-Access-Token': tok } });
    const j = await r.json();
    (j.assets || []).forEach((a) => out.push(a.key));
    const link = r.headers.get('link') || '';
    const m = link.match(/<([^>]+)>;\s*rel="next"/);
    url = m ? m[1] : null;
  }
  return out;
}

async function getOne(key) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const r = await fetch(`${API}/themes/${THEME}/assets.json?asset%5Bkey%5D=${encodeURIComponent(key)}`, { headers: { 'X-Shopify-Access-Token': tok } });
    if (r.status === 200) {
      const j = await r.json();
      return { key, status: 200, value: j.asset ? j.asset.value : null };
    }
    if (r.status === 429 || r.status >= 500) {
      await new Promise((res) => setTimeout(res, 800 * (attempt + 1)));
      continue;
    }
    return { key, status: r.status, value: null };
  }
  return { key, status: 429, value: null };
}

(async () => {
  const keys = await listKeys();
  const targets = keys.filter((k) => EXTS.some((e) => k.endsWith(e)));
  console.log(`theme=${THEME} assets=${keys.length} scanned=${targets.length} exts=${EXTS.join('|')} needle=${NEEDLE}`);
  const hits = [];
  const scanned = [];
  const failed = [];
  for (let i = 0; i < targets.length; i += 4) {
    const batch = targets.slice(i, i + 4);
    const res = await Promise.all(batch.map(getOne));
    res.forEach((r) => {
      if (r.value == null) { failed.push({ key: r.key, status: r.status }); return; }
      scanned.push(r.key);
      const lines = r.value.split('\n');
      lines.forEach((ln, idx) => {
        if (ln.includes(NEEDLE)) hits.push({ file: r.key, line: idx + 1, text: ln.trim().slice(0, 300) });
      });
    });
  }
  hits.forEach((h) => console.log(`${h.file}:${h.line}: ${h.text}`));
  console.log('---');
  console.log('scanned_files=' + scanned.length + ' failed=' + failed.length + ' hits=' + hits.length);
  if (failed.length) console.log('failed_keys=' + JSON.stringify(failed.slice(0, 20)));
  fs.writeFileSync(path.join(__dirname, `grep-${NEEDLE}.json`), JSON.stringify({ theme: THEME, needle: NEEDLE, scanned, failed, hits }, null, 1), 'utf8');
})().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
