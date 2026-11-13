const fs = require('fs');
(async () => {
  for (let i = 1; i <= 5; i++) {
    try {
      const r = await fetch('https://tz10ag-fj.myshopify.com/', { headers: { 'User-Agent': 'Mozilla/5.0' } });
      const t = await r.text();
      fs.writeFileSync('stores/tz10ag-fj/data/storefront-glomyx-2026-11-10.html', t, 'utf8');
      const glomyx = (t.match(/glomyx/gi) || []).length, glowmyx = (t.match(/glowmyx/gi) || []).length, bdzuml = (t.match(/bdzuml/gi) || []).length;
      const title = (t.match(/<title>([^<]*)<\/title>/) || [])[1] || null;
      const idx = t.search(/glomyx/i);
      const ctx = idx >= 0 ? t.slice(Math.max(0, idx - 160), idx + 160).replace(/\s+/g, ' ') : '';
      console.log(JSON.stringify({ status: r.status, len: t.length, glomyx, glowmyx, bdzuml, title, ctx, hasPassword: /password/i.test(t) }));
      return;
    } catch (e) { console.log('attempt ' + i + ' ERR ' + (e.cause ? e.cause.code : e.message)); await new Promise(res => setTimeout(res, 3000)); }
  }
})();