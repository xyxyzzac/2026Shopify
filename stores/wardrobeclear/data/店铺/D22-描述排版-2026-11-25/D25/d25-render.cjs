// D25：把 before/after 渲染成可截图的本地页面（只读，不碰店铺）
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const counts = JSON.parse(fs.readFileSync(path.join(dir, 'd25-counts.json'), 'utf8'));

const CSS = `
  *{box-sizing:border-box}
  body{margin:0;background:#ffffff;font-family:"Segoe UI",-apple-system,Arial,sans-serif;color:#1f2328}
  .wrap{width:900px;margin:0 auto;padding:24px 28px 40px}
  .tag{display:inline-block;font-size:12px;line-height:18px;padding:2px 8px;border-radius:4px;margin-bottom:14px}
  .tag.before{background:#fdecec;color:#b42318}
  .tag.after{background:#e7f6ec;color:#0f7b3d}
  .desc img{max-width:100%;height:auto;display:block;margin:10px 0;border-radius:8px}
  .desc table{border-collapse:collapse;width:100%;margin:12px 0;font-size:14px}
  .desc td{border:1px solid #e3e6ea;padding:6px 10px;vertical-align:top}
  .desc p{margin:10px 0;line-height:1.6}
  .desc span{line-height:1.6}
  .desc div{margin:6px 0}
  .desc h3{font-size:20px;margin:14px 0 8px}
  .desc ul,.desc ol{margin:10px 0 10px 22px}
  .desc li{margin:6px 0;line-height:1.6}
`;

function page(kind, handle, html) {
  const label = kind === 'before' ? 'BEFORE · 现状（带 Shopline 外壳）' : 'AFTER · 剥壳后';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${kind} ${handle}</title><style>${CSS}</style></head>
<body><div class="wrap"><span class="tag ${kind}">${label}</span><div class="desc">${html}</div></div></body></html>`;
}

for (const p of counts.products) {
  for (const kind of ['before', 'after']) {
    const src = path.join(dir, `${kind}-${p.handle}.html`);
    const html = fs.readFileSync(src, 'utf8');
    const out = path.join(dir, `render-${kind}-${p.handle}.html`);
    fs.writeFileSync(out, page(kind, p.handle, html), 'utf8');
    console.log('wrote ' + path.basename(out) + ' (' + html.length + ' chars of description)');
  }
}
