// D1 4) Admin token probe: read-only GraphQL query, no mutations, token never printed
const fs = require('fs');
const path = require('path');
const OUT = __dirname;
const WS = 'C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const targets = [
  { rel: '.tools/secrets/store-token.json', shop: 'xhj8pg-ir.myshopify.com', label: 'WardrobeClear' },
  { rel: '.tools/secrets/store-token-eu.json', shop: 'tz10ag-fj.myshopify.com', label: 'Glomyx' },
];

(async () => {
  const out = [];
  for (const t of targets) {
    const p = path.join(WS, t.rel);
    const rec = { label: t.label, shop: t.shop, file: t.rel, exists: fs.existsSync(p) };
    if (!rec.exists) { out.push(rec); continue; }
    let j;
    try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { rec.parseError = e.message; out.push(rec); continue; }
    const token = j.access_token || j.token || j.accessToken;
    rec.tokenFieldPresent = !!token;
    rec.tokenLength = token ? String(token).length : 0;
    if (!token) { out.push(rec); continue; }
    const url = 'https://' + t.shop + '/admin/api/2024-10/graphql.json';
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': String(token) },
        body: JSON.stringify({ query: '{ shop { name myshopifyDomain currencyCode } }' }),
      });
      const text = await r.text();
      rec.httpStatus = r.status;
      rec.bodyHead = text.slice(0, 300);
      try { const gj = JSON.parse(text); rec.graphqlErrors = gj.errors || null; rec.shopName = gj.data && gj.data.shop ? gj.data.shop.name : null; } catch (e) { }
    } catch (e) {
      rec.fetchError = e.message;
    }
    out.push(rec);
  }
  fs.writeFileSync(path.join(OUT, 'admin-token-probe.json'), JSON.stringify({ measuredAt: new Date().toISOString(), results: out }, null, 2), 'utf8');
  for (const r of out) console.log(JSON.stringify({ label: r.label, shop: r.shop, httpStatus: r.httpStatus, graphqlErrors: r.graphqlErrors, shopName: r.shopName, bodyHead: r.bodyHead ? r.bodyHead.slice(0, 160) : undefined, fetchError: r.fetchError }));
})().catch((e) => console.log('ERR', e && e.message));
