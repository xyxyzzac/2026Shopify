// D3 §2④⑥ 补测：对已落盘的 P1/P2 PDP HTML 做逐行定位（不联网）
const fs = require('fs');
const path = require('path');
const D = __dirname;

function htmlToLines(html) {
  let s = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  // 保留属性里的 href 以便查链接
  s = s.replace(/<(a)\b[^>]*href="([^"]+)"[^>]*>/gi, (m, t, href) => `\n[[A href=${href}]]\n`);
  s = s.replace(/<(form)\b([^>]*)>/gi, (m, t, attrs) => `\n[[FORM ${attrs.trim().replace(/\s+/g, ' ')}]]\n`);
  s = s.replace(/<(button)\b([^>]*)>/gi, (m, t, attrs) => `\n[[BUTTON ${attrs.trim().replace(/\s+/g, ' ').slice(0, 160)}]]\n`);
  s = s.replace(/<meta\b[^>]*name="viewport"[^>]*>/gi, m => `\n[[VIEWPORT ${m}]]\n`);
  s = s.replace(/<br\s*\/?>/gi, '\n');
  s = s.replace(/<\/(p|div|li|h1|h2|h3|h4|td|tr|section|label|option|span|form|button)>/gi, '\n');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
       .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&times;/g, '×').replace(/&check;/g, '✓');
  return s.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).filter(l => l.length > 0);
}

const RES = {};
for (const code of ['P1', 'P2']) {
  const html = fs.readFileSync(path.join(D, `page-${code}.html`), 'utf8');
  const lines = htmlToLines(html);
  fs.writeFileSync(path.join(D, `pdplines-${code}.txt`), lines.map((l, i) => `${i + 1}: ${l}`).join('\n'), 'utf8');
  const find = (re, max = 6) => {
    const out = [];
    for (let i = 0; i < lines.length && out.length < max; i++) {
      if (re.test(lines[i])) out.push({ line: i + 1, text: lines[i].slice(0, 200) });
    }
    return out;
  };
  const hits = {
    totalLines: lines.length,
    viewport: find(/\[\[VIEWPORT/),
    forms: find(/\[\[FORM/, 8),
    cartAdd: find(/\/cart\/add/),
    addToCartText: find(/^(Add to cart|Add To Cart|Add to Cart|Buy it now|Sold out|Pre-order)$/i),
    shippingTier: find(/free express shipping|orders over \$30|free shipping/i),
    deliveryDays: find(/business days|10\s*[-–]\s*17|delivery|ships? (within|in)/i),
    shippingPolicyLink: find(/\[\[A href=[^\]]*shipping[^\]]*\]\]/i, 10),
    cartPolicyLinks: {
      refund: find(/\[\[A href=[^\]]*refund[^\]]*\]\]/i, 4),
      privacy: find(/\[\[A href=[^\]]*privacy[^\]]*\]\]/i, 4),
      terms: find(/\[\[A href=[^\]]*terms[^\]]*\]\]/i, 4),
      contact: find(/\[\[A href=[^\]]*contact[^\]]*\]\]/i, 4),
    },
    cartJsEvidence: find(/cart\.js|window\.routes|routes\.root/i, 8),
    stickyOrBar: find(/sticky|announcement|top-bar|marquee/i, 8),
  };
  RES[code] = hits;
  console.log(`\n===${code} 行数=${lines.length}`);
  for (const k of Object.keys(hits)) {
    if (k === 'totalLines') continue;
    const v = hits[k];
    if (Array.isArray(v)) v.forEach(h => console.log(`  ${k} :${h.line} ${h.text}`));
    else for (const [kk, arr] of Object.entries(v)) arr.forEach(h => console.log(`  ${k}.${kk} :${h.line} ${h.text}`));
  }
}
fs.writeFileSync(path.join(D, 'd3-shipping-viewport-scan.json'), JSON.stringify({ measuredAt: new Date().toISOString(), result: RES }, null, 2), 'utf8');
