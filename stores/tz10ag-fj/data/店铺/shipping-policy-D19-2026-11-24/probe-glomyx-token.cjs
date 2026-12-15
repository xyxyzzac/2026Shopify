// D19 只读：试 Glomyx( tz10ag-fj ) 是否有可用 token（只读 shop name + shopPolicies），不做写操作
const fs = require('fs');
const STORE = 'tz10ag-fj.myshopify.com';
const API = '2025-07';
const OUT = 'stores/tz10ag-fj/data/店铺/shipping-policy-D19-2026-11-24/token-probe.json';

const cands = ['.tools/secrets/store-token-eu.json', '.tools/secrets/store-token-glomyx.json', '.tools/secrets/store-token-tz10ag.json'];

(async () => {
  const out = { at: new Date().toISOString(), store: STORE, results: [] };
  for (const f of cands) {
    const rec = { file: f };
    if (!fs.existsSync(f)) { rec.exists = false; out.results.push(rec); console.log(f, 'MISSING'); continue; }
    rec.exists = true;
    rec.bytes = fs.statSync(f).size;
    const raw = JSON.parse(fs.readFileSync(f, 'utf8'));
    const token = raw.access_token;
    rec.prefix = String(token).slice(0, 8);
    rec.len = String(token).length;
    rec.keys = Object.keys(raw);
    const r = await fetch(`https://${STORE}/admin/api/${API}/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
      body: JSON.stringify({ query: '{ shop { name myshopifyDomain currencyCode } shop { shopPolicies { type title } } }' }),
    });
    const t = await r.text();
    rec.status = r.status;
    rec.body = t.slice(0, 400);
    out.results.push(rec);
    console.log(f, 'bytes', rec.bytes, 'prefix', rec.prefix, 'len', rec.len, '→', r.status, t.slice(0, 200));
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1), 'utf8');
})();
