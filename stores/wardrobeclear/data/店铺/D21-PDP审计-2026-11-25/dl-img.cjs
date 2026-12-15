const fs = require('fs');
const path = require('path');
const dir = __dirname;
const pdp = JSON.parse(fs.readFileSync(path.join(dir, 'pdp.json'), 'utf8')).data.productByIdentifier;
const imgs = pdp.images.nodes;
const outDir = path.join(dir, 'img');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const pick = [0, 1, imgs.length - 1];
  for (const i of pick) {
    const im = imgs[i];
    const url = im.url;
    const r = await fetch(url);
    const buf = Buffer.from(await r.arrayBuffer());
    const ext = (url.match(/\.(jpg|jpeg|png|webp)/i) || [, 'jpg'])[1];
    const f = path.join(outDir, `p${i + 1}-${im.width}x${im.height}.${ext}`);
    fs.writeFileSync(f, buf);
    console.log(`#${i + 1}`, im.width + 'x' + im.height, 'status=' + r.status, 'bytes=' + buf.length, '->', f);
  }
  fs.writeFileSync(path.join(dir, 'images-list.json'), JSON.stringify(imgs.map((x, i) => ({ pos: i + 1, w: x.width, h: x.height, alt: x.altText, url: x.url })), null, 1), 'utf8');
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
