// 归档两条待删 listing 的图（只读 CDN），并导出目标 listing 的改价前变体价 CSV
const https = require('https');
const fs = require('fs');
const path = require('path');

const DIR = 'stores/wardrobeclear/data/店铺/待删重复SKU-2026-11-23';
const DUPS = [15455001116905, 15455000953065];
const TARGET = 15454997283049;

function get(u, depth = 0) {
  return new Promise((res) => {
    https
      .get(u, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (r) => {
        if ([301, 302, 307, 308].includes(r.statusCode) && r.headers.location && depth < 5) {
          const l = r.headers.location.startsWith('http') ? r.headers.location : new URL(r.headers.location, u).href;
          r.resume();
          return res(get(l, depth + 1));
        }
        const ch = [];
        r.on('data', (c) => ch.push(c));
        r.on('end', () => res({ status: r.statusCode, buf: Buffer.concat(ch) }));
      })
      .on('error', (e) => res({ status: 0, buf: Buffer.from('ERR ' + e.message) }));
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const manifest = { archImagesAt: new Date().toISOString(), sets: {} };
  for (const id of DUPS) {
    const s = JSON.parse(fs.readFileSync(path.join(DIR, `snapshot-${id}.json`), 'utf8'));
    const sub = path.join(DIR, `images-dup-${id}`);
    fs.mkdirSync(sub, { recursive: true });
    const rec = [];
    let i = 0;
    for (const u0 of s.images) {
      i++;
      const u = u0.startsWith('//') ? 'https:' + u0 : u0;
      const base = path.basename(u.split('?')[0]);
      const out = path.join(sub, String(i).padStart(2, '0') + '-' + base);
      const r = await get(u);
      if (r.status === 200) fs.writeFileSync(out, r.buf);
      rec.push({ pos: i, url: u, file: path.basename(out), status: r.status, bytes: r.buf.length });
      console.log(id, i + '/' + s.images.length, r.status, r.buf.length);
      await sleep(400);
    }
    manifest.sets[id] = rec;
  }
  fs.writeFileSync(path.join(DIR, 'images-archive-manifest.json'), JSON.stringify(manifest, null, 1));

  // 目标 listing 改价前快照 CSV（回滚用）
  const t = JSON.parse(fs.readFileSync(path.join(DIR, `snapshot-${TARGET}.json`), 'utf8'));
  const lines = ['variant_id,color,size,price_cents,price_usd,compare_at_price_cents,available'];
  for (const v of t.variants) {
    lines.push([v.id, '"' + String(v.option1).replace(/"/g, '""') + '"', v.option2, v.price, (Number(v.price) / 100).toFixed(2), v.compare_at_price, v.available].join(','));
  }
  fs.writeFileSync(path.join(DIR, `variant-prices-before-${TARGET}.csv`), lines.join('\r\n') + '\r\n', 'utf8');
  console.log('csv rows', lines.length - 1);
  console.log('distinct prices', JSON.stringify(t.priceDistinctCents));
})();
