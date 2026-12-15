// D19 只读：抓 Glomyx 公开 shipping policy 原文（无 token，只能取前台）
const fs = require('fs');
const OUTDIR = 'stores/tz10ag-fj/data/店铺/shipping-policy-D19-2026-11-24';

const targets = [
  'https://glomyx.com/policies/shipping-policy',
  'https://tz10ag-fj.myshopify.com/policies/shipping-policy',
];

function toPlain(html) {
  let s = html;
  // 去掉 head/script/style
  s = s.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  // 只取 <main> 或 shopify-policy__body 容器（有的话）
  const m = s.match(/<main[\s\S]*?<\/main>/i) || s.match(/class="shopify-policy__body"[\s\S]*?<\/div>/i);
  if (m) s = m[0];
  s = s.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div|h\d|tr)>/gi, '\n').replace(/<[^>]+>/g, '');
  s = s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&mdash;/g, '—').replace(/&ndash;/g, '–');
  return s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const results = [];
  for (const url of targets) {
    const rec = { url, at: new Date().toISOString() };
    try {
      const r = await fetch(url, {
        redirect: 'follow',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      rec.status = r.status;
      rec.finalUrl = r.url;
      const html = await r.text();
      rec.htmlBytes = Buffer.byteLength(html, 'utf8');
      const plain = toPlain(html);
      rec.plainChars = plain.length;
      rec.title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || null;
      if (r.status === 200 && plain.length > 50) {
        const slug = url.includes('myshopify') ? 'myshopify' : 'glomyx';
        fs.writeFileSync(`${OUTDIR}/glomyx-shipping-${slug}.html`, html, 'utf8');
        fs.writeFileSync(`${OUTDIR}/glomyx-shipping-${slug}.txt`, plain, 'utf8');
        rec.saved = `glomyx-shipping-${slug}.txt`;
      }
      results.push(rec);
      console.log(url, '→', r.status, 'final', r.url, 'html', rec.htmlBytes, 'plain', rec.plainChars, 'title=', rec.title);
      if (rec.saved) { console.log('---- PLAIN ----'); console.log(plain); }
    } catch (e) {
      rec.error = String(e && e.message || e);
      results.push(rec);
      console.log(url, '→ ERROR', rec.error);
    }
  }
  fs.writeFileSync(`${OUTDIR}/fetch-result.json`, JSON.stringify(results, null, 1), 'utf8');
})();
