const fs = require('fs');
const path = require('path');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
const dir = path.join(root, 'stores/tz10ag-fj/data/店铺/compare-at-2026-11-28');
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  return r.json();
}
const Q = `query ($id: ID!, $names: [String!]!) { theme(id: $id) { files(filenames: $names) { nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`;
function strip(raw) { const i = raw.indexOf('{'); return i > 0 ? raw.slice(i) : raw; }
function collect(obj, prefix, out) {
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      const p = prefix ? prefix + '.' + k : k;
      if (/lang|curr|locale|country|selector/i.test(k)) out[p] = JSON.stringify(v).slice(0, 120);
      else if (v && typeof v === 'object') collect(v, p, out);
    }
  }
  return out;
}
(async () => {
  const ids = { MAIN: 'gid://shopify/OnlineStoreTheme/189060284504', DROPDOWN: 'gid://shopify/OnlineStoreTheme/189060415576' };
  const names = ['sections/header-group.json', 'config/settings_data.json'];
  const res = {};
  for (const [label, id] of Object.entries(ids)) {
    const r = await gql(Q, { id, names });
    const files = {};
    for (const n of r.data.theme.files.nodes) files[n.filename] = n.body.content || '';
    fs.writeFileSync(path.join(dir, 'hdr-' + label + '-header-group.json'), files['sections/header-group.json'] || '', 'utf8');
    res[label] = collect(JSON.parse(strip(files['sections/header-group.json'] || '{}')), '', {});
  }
  const keys = [...new Set([...Object.keys(res.MAIN), ...Object.keys(res.DROPDOWN)])].sort();
  const diff = [];
  for (const k of keys) if (res.MAIN[k] !== res.DROPDOWN[k]) diff.push({ k, MAIN: res.MAIN[k], DROPDOWN: res.DROPDOWN[k] });
  console.log('candidate_keys=' + keys.length + ' diffs=' + diff.length);
  diff.slice(0, 20).forEach((d) => console.log('  ' + d.k + '  MAIN=' + d.MAIN + '  DROP=' + d.DROPDOWN));
})();
