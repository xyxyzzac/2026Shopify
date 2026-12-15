// D25 试点：剥掉商品描述里的 Shopline(spz) 外壳，只留纯 HTML
// 只读：只拉 descriptionHtml，不写店铺。产出 before/after + 计数。
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10`;
const outDir = __dirname;

const HANDLES = [
  'shecurve-faja-shapewear-bodysuit-for-women-1732131533229822183e1c4e5ae-4c5b-4a91-91d5-511dca77c855',
  'homug-mens-windproof-warm-tactical-cargo-pants-for-outdoors-1731640525806539670'
];

async function gql(query, variables) {
  const r = await fetch(`${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok },
    body: JSON.stringify({ query, variables })
  });
  const j = await r.json();
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 300));
  return j.data;
}

function count(html, re) { return (html.match(re) || []).length; }

function stats(html) {
  const s = html || '';
  return {
    len: s.length,
    img: count(s, /<img\b/gi),
    table: count(s, /<table\b/gi),
    h3: count(s, /<h3\b/gi),
    empty_p: count(s, /<p\b[^>]*>(?:\s|&nbsp;|\u00a0|<br\s*\/?>)*<\/p>/gi),
    empty_div: count(s, /<div\b[^>]*>(?:\s|&nbsp;|\u00a0|<br\s*\/?>)*<\/div>/gi),
    empty_span: count(s, /<span\b[^>]*>(?:\s|&nbsp;|\u00a0|<br\s*\/?>)*<\/span>/gi),
    ispz_attr: count(s, /i-spzhtml/gi),
    spz_tag: count(s, /<\/?spz-[a-z0-9-]+/gi),
    sizer: count(s, /<i-spzhtml-sizer/gi),
    aspect_attr: count(s, /data-aspect-ratio/gi)
  };
}

function textOf(html) {
  return String(html || '')
    .replace(/<i-spzhtml-sizer[\s\S]*?<\/i-spzhtml-sizer>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripShell(html) {
  let s = String(html || '');
  const report = {};
  report.sizer_removed = count(s, /<i-spzhtml-sizer[\s\S]*?<\/i-spzhtml-sizer>/gi);
  // 1) 整块删掉 sizer（含内部的占位 img）
  s = s.replace(/<i-spzhtml-sizer[\s\S]*?<\/i-spzhtml-sizer>/gi, '');
  s = s.replace(/<i-spzhtml-sizer[^>]*\/?>/gi, '');
  // 2) 只去标签、保留内容：spz-* 自定义元素
  report.spz_tag_removed = count(s, /<\/?spz-[a-z0-9-]*[^>]*>/gi);
  s = s.replace(/<\/?spz-[a-z0-9-]*[^>]*>/gi, '');
  // 3) 去 shopline 运行时属性
  report.ispz_attr_removed = count(s, /\s+i-spzhtml-[a-z0-9-]+(?:="[^"]*")?/gi);
  s = s.replace(/\s+i-spzhtml-[a-z0-9-]+(?:="[^"]*")?/gi, '');
  s = s.replace(/\s+(?:layout|auto-fit|data-full-width|data-aspect-ratio)="[^"]*"/gi, '');
  s = s.replace(/\s+expanded=""/gi, '');
  s = s.replace(/\s+slot="i-spzhtml-svc"/gi, '');
  s = s.replace(/\s+aria-hidden="true"\s+role="presentation"/gi, '');
  // 3b) class 里残留的 i-spzhtml-* 令牌（如 class="i-spzhtml-layout-intrinsic"）
  report.class_tokens_removed = count(s, /\bi-spzhtml-[a-z0-9-]+/gi);
  s = s.replace(/\bclass="([^"]*)"/gi, (m, cls) => {
    const cleaned = cls.split(/\s+/).filter((c) => c && !/^i-spzhtml-/i.test(c)).join(' ');
    return cleaned ? `class="${cleaned}"` : '';
  });
  // 3c) img 上写死的 height 属性（与宽度比例打架，是「高一块矮一块」的直接来源）
  report.img_height_removed = count(s, /<img\b[^>]*?\s+height="\d+"/gi);
  s = s.replace(/(<img\b[^>]*?)\s+height="\d+"/gi, '$1');
  // 4) 反复删空容器
  const emptyRes = [
    /<p\b[^>]*>(?:\s|&nbsp;|\u00a0|<br\s*\/?>)*<\/p>/gi,
    /<div\b[^>]*>(?:\s|&nbsp;|\u00a0|<br\s*\/?>)*<\/div>/gi,
    /<span\b[^>]*>(?:\s|&nbsp;|\u00a0|<br\s*\/?>)*<\/span>/gi
  ];
  let prev;
  let rounds = 0;
  do {
    prev = s;
    for (const re of emptyRes) s = s.replace(re, '');
    rounds++;
  } while (s !== prev && rounds < 20);
  report.empty_rounds = rounds;
  // 5) 标签之间只留纯空白的文本节点压掉（不改任何可见文字）
  s = s.replace(/>\s+</g, '><');
  return { html: s, report };
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const summary = { generated_at: new Date().toISOString(), shop: SHOP, products: [] };
  for (const handle of HANDLES) {
    const q = `query($h: String!) { productByHandle(handle: $h) { id handle title status descriptionHtml images(first: 40) { nodes { id url } } } }`;
    const d = await gql(q, { h: handle });
    const p = d.productByHandle;
    if (!p) throw new Error('product not found: ' + handle);
    const before = p.descriptionHtml || '';
    const { html: after, report } = stripShell(before);
    // 内容图口径：先去掉 sizer 占位图（aria-hidden 的 1x1 占位，不是内容图）再计数
    const beforeContent = before.replace(/<i-spzhtml-sizer[\s\S]*?<\/i-spzhtml-sizer>/gi, '');
    const b = stats(before), bContent = stats(beforeContent), a = stats(after);
    const tb = textOf(before), ta = textOf(after);
    const row = {
      handle: p.handle,
      id: p.id,
      title: p.title,
      status: p.status,
      before: b,
      before_content: bContent,
      after: a,
      strip: report,
      checks: {
        img_equal: bContent.img === a.img,
        img_before: bContent.img, img_after: a.img, img_before_raw: b.img,
        sizer_img_removed: b.img - bContent.img,
        table_equal: bContent.table === a.table,
        text_equal: tb === ta,
        text_len_before: tb.length,
        text_len_after: ta.length,
        char_delta: a.len - b.len
      }
    };
    if (!row.checks.img_equal) throw new Error('img count changed for ' + handle + ' (' + bContent.img + ' -> ' + a.img + ')');
    if (!row.checks.text_equal) throw new Error('visible text changed for ' + handle + ' (before ' + tb.length + ' / after ' + ta.length + ')');
    fs.writeFileSync(path.join(outDir, `before-${p.handle}.html`), before, 'utf8');
    fs.writeFileSync(path.join(outDir, `after-${p.handle}.html`), after, 'utf8');
    summary.products.push(row);
    console.log(`[OK] ${p.handle}`);
    console.log(`     before len=${b.len} img=${b.img} table=${b.table} empty_p=${b.empty_p} empty_div=${b.empty_div} ispz=${b.ispz_attr}`);
    console.log(`     after  len=${a.len} img=${a.img} table=${a.table} empty_p=${a.empty_p} empty_div=${a.empty_div} ispz=${a.ispz_attr}`);
    console.log(`     delta=${row.checks.char_delta} text_equal=${row.checks.text_equal} text_len=${row.checks.text_len_before}->${row.checks.text_len_after}`);
  }
  fs.writeFileSync(path.join(outDir, 'd25-counts.json'), JSON.stringify(summary, null, 2), 'utf8');
  console.log('saved -> ' + outDir);
}
main().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
