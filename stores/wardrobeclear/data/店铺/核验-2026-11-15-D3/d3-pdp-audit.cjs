// D3 首轮 3 个 SKU 落地页只读体检（纯 HTTP fetch，不下单、不改页面）
const fs = require('fs');
const path = require('path');
const OUT = path.join('C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify\\stores\\wardrobeclear\\data\\店铺', '核验-2026-11-15-D3');
fs.mkdirSync(OUT, { recursive: true });

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const TARGETS = [
  { code: 'P1', handle: 'corduroy-polo-collar-sweater-couple-autumn-and-winter-style-plus-velvet-thickened-simple-fashion-lamb-wool-coat-comfort-long-sleeve-clothes-vintage-streetwear-vacation-outfits', expectPrice: '9.90' },
  { code: 'P2', handle: 'men-s-cotton-blend-hoodie-long-sleeve-regular-fit-1', expectPrice: '19.99' },
  { code: 'P3', handle: '5-packoversized-unisex-vintage-heavyweight-cotton-t-shirts-2196492748344', expectPrice: '19.99' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const decode = (s) => s
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&rsquo;/g, "'").replace(/&ldquo;/g, '"').replace(/&rdquo;/g, '"')
  .replace(/&hellip;/g, '…').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&#(\d+);/g, (m, d) => String.fromCharCode(+d));

function htmlToLines(html) {
  let h = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr|\/td|\/option|\/span)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  h = decode(h);
  const lines = h.split('\n').map((l) => l.replace(/[ \t\u00a0]+/g, ' ').trim()).filter((l) => l.length > 0);
  const merged = [];
  for (const l of lines) {
    if (merged.length && l.length < 3) { merged[merged.length - 1] += ' ' + l; continue; }
    merged.push(l);
  }
  return merged;
}

function grepIdx(lines, re) {
  const hits = [];
  lines.forEach((l, i) => { if (re.test(l)) hits.push({ line: i + 1, text: l.slice(0, 220) }); });
  return hits;
}

(async () => {
  const all = [];
  for (const t of TARGETS) {
    const url = 'https://wardrobeclear.com/products/' + t.handle + '?country=US';
    let res, html, status;
    for (let attempt = 1; attempt <= 3; attempt++) {
      res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'text/html' } });
      status = res.status;
      html = await res.text();
      if (status === 200) break;
      await sleep(20000 * attempt);
    }
    fs.writeFileSync(path.join(OUT, 'page-' + t.code + '.html'), html, 'utf8');
    const lines = htmlToLines(html);
    fs.writeFileSync(path.join(OUT, 'text-' + t.code + '.txt'), lines.map((l, i) => String(i + 1).padStart(5, ' ') + ': ' + l).join('\n'), 'utf8');

    const rec = { code: t.code, handle: t.handle, url, status, htmlBytes: html.length, textLines: lines.length };
    // ① 价格 / 划线价
    rec.priceHits = grepIdx(lines, /\$|USD/).filter((h) => /\d/.test(h.text)).slice(0, 12);
    rec.compareAtHtml = (html.match(/compare[_-]?at[_-]?price[^,}]{0,80}/gi) || []).slice(0, 6);
    // ② 变体 / 尺码选择器
    rec.selector = {
      selects: (html.match(/<select[^>]*>/gi) || []).length,
      options: (html.match(/<option[^>]*>/gi) || []).length,
      sizeInputs: (html.match(/name="[^"]*(size|Size)[^"]*"/g) || []).length,
      sizeLabelHits: grepIdx(lines, /^(size|尺码|Size:)/i).slice(0, 8),
      unavailableHits: (html.match(/unavailable|sold out|Sold out/gi) || []).length,
    };
    // ③ 尺码表
    rec.sizeChart = {
      chartWords: grepIdx(lines, /size chart|size guide|sizing chart|measurement|尺码表/i).slice(0, 6),
      tables: (html.match(/<table/gi) || []).length,
      cmHits: grepIdx(lines, /\bcm\b|centimet/i).slice(0, 6),
    };
    // ④ 运费/时效
    rec.shipping = {
      hits699: grepIdx(lines, /\$6\.99|6\.99/).slice(0, 6),
      freeShip: grepIdx(lines, /free (express )?shipping|free shipping|over \$30|满 \$?30/i).slice(0, 6),
      days: grepIdx(lines, /business day|working day|10[\s-–]*17|delivery/i).slice(0, 8),
    };
    // ⑤ 政策链接
    rec.policyLinks = [...new Set((html.match(/\/policies\/[a-z0-9\-]+/gi) || []))].slice(0, 12);
    rec.policyAnchors = [...new Set([...html.matchAll(/href="([^"]*(refund|return|shipping|policy)[^"]*)"/gi)].map((m) => m[1]))].slice(0, 12);
    // ⑥ 加购按钮 + viewport
    rec.cart = {
      addToCart: (html.match(/name="add"|Add to cart|add-to-cart|product-form/gi) || []).length,
      soldOut: (html.match(/Sold out/gi) || []).length,
      viewport: (html.match(/<meta[^>]+name="viewport"[^>]*>/i) || [null])[0],
      cartJs: (html.match(/cart\.js|\/cart\/add/g) || []).length,
    };
    all.push(rec);
    console.log('==', t.code, 'status', status, 'bytes', html.length, 'textLines', lines.length);
    await sleep(2500);
  }
  fs.writeFileSync(path.join(OUT, 'd3-summary.json'), JSON.stringify({ measuredAt: new Date().toISOString(), all }, null, 2), 'utf8');
  console.log('saved', path.join(OUT, 'd3-summary.json'));
})().catch((e) => console.log('ERR', e && e.message));
