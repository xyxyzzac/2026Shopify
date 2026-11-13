// Read-only Admin API query runner for handover inventory (glowmyx-ops, 2026-11-10)
// Usage: node handover-query.cjs <query.graphql> <out.json>
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const qf = process.argv[2], of = process.argv[3];
const query = fs.readFileSync(qf, 'utf8');
const version = process.argv[4] || '2025-07';
fetch('https://tz10ag-fj.myshopify.com/admin/api/' + version + '/graphql.json', {
  method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
  body: JSON.stringify({ query }),
}).then(r => r.text()).then(t => {
  fs.writeFileSync(of, t.replace(/^\uFEFF/, ''), 'utf8');
  let summary = { bytes: t.length };
  try { const j = JSON.parse(t); summary.errors = j.errors ? j.errors.map(e => e.message) : null; summary.hasData = !!j.data; } catch (e) { summary.parseError = String(e); }
  console.log(JSON.stringify(summary));
}).catch(e => { console.error('ERR', e.message); process.exit(1); });