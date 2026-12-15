// Download the 9 description-embedded images of glomyx-motor-scent
const fs = require('fs');
const path = require('path');
const W = String.raw`C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28\_work`;
const OUT = path.join(W, 'src', 'motor-scent-desc');
fs.mkdirSync(OUT, { recursive: true });
const urls = [
  'https://img-va.myshopline.com/image/store/1789364502187/motor-scent-f1.webp?w=1500&h=1500',
  'https://img-va.myshopline.com/image/store/1789364502187/motor-scent-gt3-(1).webp?w=1500&h=1500',
  'https://img-va.myshopline.com/image/store/1789364502187/motor-scent-rev1-f1-v2.webp?w=710&h=710',
  'https://img-va.myshopline.com/image/store/1789364502187/motor-scent-rev2-gt3-v2.webp?w=710&h=710',
  'https://img-va.myshopline.com/image/store/1789364502187/motor-scent-rev3-m4-v2.webp?w=710&h=710',
  'https://img-va.myshopline.com/image/store/1789364502187/motor-scent-rev4-raptor-v2.webp?w=710&h=710',
  'https://img-va.myshopline.com/image/store/1789364502187/motor-scent-rev6-greensvj-v2.webp?w=550&h=550',
  'https://img-va.myshopline.com/image/store/1789364502187/motor-scent-rev7-orangesvj-v2.webp?w=1420&h=1420',
  'https://img-va.myshopline.com/image/store/1789364502187/motor-scent-rev8-hellcat-v2.webp?w=1420&h=1420',
];
(async () => {
  const rows = [];
  for (let i = 0; i < urls.length; i++) {
    const u = urls[i];
    const base = decodeURIComponent(u.split('/').pop().split('?')[0]).replace(/[()]/g, '_');
    const name = `desc-${String(i + 1).padStart(2, '0')}-${base}`;
    const dest = path.join(OUT, name);
    const res = await fetch(u);
    if (!res.ok) { console.log('FAIL', name, res.status); continue; }
    fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
    console.log(name, fs.statSync(dest).size);
    rows.push({ pos: i + 1, file: name, url: u, bytes: fs.statSync(dest).size });
  }
  fs.writeFileSync(path.join(W, 'motor-desc-downloaded.json'), JSON.stringify(rows, null, 1));
  console.log('TOTAL', rows.length);
})();
