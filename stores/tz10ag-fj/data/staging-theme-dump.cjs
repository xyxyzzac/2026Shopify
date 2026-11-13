const fs = require('fs');
const path = require('path');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const THEME = 'gid://shopify/OnlineStoreTheme/188255174744';
const OUT = 'stores/tz10ag-fj/data/theme/glomyx-staging-2026-11-10';
const Q = `query($id: ID!, $after: String) {
  theme(id: $id) { files(first: 250, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes { filename size updatedAt body { __typename ... on OnlineStoreThemeFileBodyText { content } } }
  } }
}`;
async function gql(query, variables) {
  const r = await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query, variables }) });
  const j = JSON.parse(await r.text());
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 500));
  return j.data;
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const manifest = [];
  let after = null, total = 0, text = 0;
  do {
    const d = await gql(Q, { id: THEME, after });
    const conn = d.theme.files;
    for (const f of conn.nodes) {
      total++;
      const content = f.body && f.body.content != null ? f.body.content : null;
      const rec = { filename: f.filename, size: Number(f.size), updatedAt: f.updatedAt, text: content != null, local: null };
      if (content != null) {
        text++;
        const flat = f.filename.split('/').join('__');
        const p = path.join(OUT, flat);
        fs.writeFileSync(p, content, 'utf8');
        rec.local = p; rec.chars = content.length;
      }
      manifest.push(rec);
    }
    after = conn.pageInfo.hasNextPage ? conn.pageInfo.endCursor : null;
  } while (after);
  fs.writeFileSync('stores/tz10ag-fj/data/theme/glomyx-staging-manifest-2026-11-10.json', JSON.stringify({ theme: THEME, fetchedAt: new Date().toISOString(), total, text, files: manifest }, null, 1));
  console.log('DONE total=' + total + ' text=' + text);
})().catch(e => { console.error('ERR ' + e.message); process.exit(1); });