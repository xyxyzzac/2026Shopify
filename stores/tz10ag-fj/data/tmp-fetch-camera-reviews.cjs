const fs = require('fs');

const target = 'https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries';
const jina = 'https://r.jina.ai/' + target;

(async () => {
  const r = await fetch(jina, {
    headers: { 'X-No-Cache': 'true', 'X-Return-Format': 'markdown' }
  });
  const txt = await r.text();
  const out = `stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/source-jina.md`;
  fs.writeFileSync(out, txt);
  const keys = ['review', 'Review', 'rating', 'star', 'verified', 'Verified', 'customer photo'];
  const res = { status: r.status, len: txt.length, hits: {} };
  for (const k of keys) res.hits[k] = txt.split(k).length - 1;
  // print any line containing review-ish words
  const lines = txt.split('\n').filter(l => /(review|rating|star|verified)/i.test(l)).slice(0, 40);
  console.log(JSON.stringify(res, null, 2));
  console.log('---LINES---');
  console.log(lines.join('\n'));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
