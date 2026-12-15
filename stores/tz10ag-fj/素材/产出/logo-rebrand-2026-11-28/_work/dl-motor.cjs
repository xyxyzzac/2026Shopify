// Download all 16 glomyx-motor-scent product images to _work/src/motor-scent/
const fs = require('fs');
const path = require('path');
const W = String.raw`C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28\_work`;
const OUT = path.join(W, 'src', 'motor-scent');
fs.mkdirSync(OUT, { recursive: true });
const data = JSON.parse(fs.readFileSync(path.join(W, 'motor-media.json'), 'utf8'));
const nodes = data.products.nodes[0].media.nodes;
(async () => {
  const rows = [];
  for (let i = 0; i < nodes.length; i++) {
    const m = nodes[i];
    const u = m.image.url;
    const name = u.split('/').pop().split('?')[0]; // motor-scent-N.png
    const dest = path.join(OUT, name);
    if (!fs.existsSync(dest)) {
      const res = await fetch(u);
      if (!res.ok) { console.log('FAIL', i + 1, res.status, u); continue; }
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(dest, buf);
    }
    const st = fs.statSync(dest);
    console.log(`${i + 1}\t${name}\t${m.image.width}x${m.image.height}\t${st.size}\t${u}`);
    rows.push({ pos: i + 1, file: name, w: m.image.width, h: m.image.height, bytes: st.size, url: u });
  }
  fs.writeFileSync(path.join(W, 'motor-downloaded.json'), JSON.stringify(rows, null, 1));
  console.log('TOTAL', rows.length);
})();
