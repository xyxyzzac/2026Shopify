const fs = require('fs');
const path = require('path');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;
const dir = __dirname;
const q = fs.readFileSync(path.join(dir, 'q-theme2.graphql'), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  let after = null;
  const all = [];
  for (let i = 0; i < 12; i++) {
    const r = await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2025-07/graphql.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
      body: JSON.stringify({ query: q, variables: { after } }),
    });
    const j = await r.json();
    if (j.errors) { console.error('GQLERR', JSON.stringify(j.errors).slice(0, 400)); break; }
    const f = j.data.theme.files;
    all.push(...f.nodes);
    if (!f.pageInfo.hasNextPage) break;
    after = f.pageInfo.endCursor;
    await sleep(600);
  }
  fs.writeFileSync(path.join(dir, 'theme-files-all.json'), JSON.stringify({ nodes: all }, null, 1), 'utf8');
  const t = all.map((x) => x.filename);
  console.log('TOTAL', all.length);
  console.log('templates: ' + t.filter((x) => x.startsWith('templates/')).join(' | '));
  console.log('sections: ' + t.filter((x) => x.startsWith('sections/')).join(' | '));
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
