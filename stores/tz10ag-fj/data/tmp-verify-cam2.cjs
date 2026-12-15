const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const store = 'tz10ag-fj.myshopify.com';
const v = '2025-07';

async function gql(query, variables) {
  const r = await fetch('https://' + store + '/admin/api/' + v + '/graphql.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (!j.data) throw new Error(JSON.stringify(j).slice(0, 900));
  return j.data;
}

async function main() {
  const themeId = 'gid://shopify/OnlineStoreTheme/189067198552';

  // page through all files
  let cursor = null, files = [];
  for (let i = 0; i < 10; i++) {
    const d = await gql(`query($id: ID!, $c: String) { theme(id: $id) { files(first: 250, after: $c) { pageInfo { hasNextPage endCursor } nodes { filename } } } }`, { id: themeId, c: cursor });
    files = files.concat(d.theme.files.nodes.map(x => x.filename));
    if (!d.theme.files.pageInfo.hasNextPage) break;
    cursor = d.theme.files.pageInfo.endCursor;
  }
  console.log('COPY_FILES=' + files.length);
  console.log('CAM_TEMPLATE=' + files.includes('templates/product.1to1-cam.json'));
  console.log('OLD_CAM_TEMPLATE=' + files.includes('templates/product.1to1cam.json'));
  console.log('ONETOONE=' + files.includes('templates/product.1to1.json'));

  const t = await gql(`query($id: ID!) { theme(id: $id) { files(first: 1, filenames: ["templates/product.1to1-cam.json"]) { nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`, { id: themeId });
  const node = t.theme.files.nodes[0];
  const body = node && node.body && node.body.content ? node.body.content : '';
  console.log('BODY_LEN=' + body.length);
  fs.writeFileSync('stores/tz10ag-fj/data/tmp-cam-template.json', body, 'utf8');
  if (body) {
    const j = JSON.parse(body);
    const secs = j.sections || {};
    const order = j.order || [];
    console.log('ORDER=' + JSON.stringify(order));
    for (const k of order) {
      const s = secs[k] || {};
      console.log('  ' + k + ' type=' + s.type + ' blocks=' + ((s.blocks && Object.keys(s.blocks).length) || 0) + (s.settings && s.settings.heading ? ' heading=' + JSON.stringify(s.settings.heading).slice(0, 60) : ''));
    }
  }
}
main().catch(e => { console.error('ERR ' + e.message); process.exit(1); });
