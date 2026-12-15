const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const store = 'tz10ag-fj.myshopify.com';
const v = '2025-07';
async function gql(query, variables) {
  const r = await fetch('https://' + store + '/admin/api/' + v + '/graphql.json', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (!j.data) throw new Error(JSON.stringify(j).slice(0, 800));
  return j.data;
}
const stats = (d) => {
  const c = (re) => (d.match(re) || []).length;
  return {
    len: d.length,
    business3: c(/3 business days/gi),
    nine: c(/9[–-]13 business days/gi),
    ten17: c(/10[–-]17 business days/gi),
    two: c(/2 business days/gi),
    upTo7: c(/up to 7 business days/gi),
    ten: c(/10 business days/gi),
    bank35: c(/3[–-]5 business days/gi),
    five7: c(/5[–-]7 business days/gi),
    buvoraq: c(/buvoraq/gi),
    bdzuml: c(/bdzuml/gi),
  };
};
async function main() {
  const out = {};
  const p = await gql(`query { p1: products(first: 1, query: "handle:brightmas-smart-balcony-lights") { nodes { handle templateSuffix updatedAt descriptionHtml } }
      p2: products(first: 1, query: "handle:glomyx-4k-64mp-flip-screen-digital-camera") { nodes { handle templateSuffix updatedAt descriptionHtml } } }`);
  for (const k of ['p1', 'p2']) {
    const prod = p[k].nodes[0];
    out[prod.handle] = { suffix: prod.templateSuffix, updatedAt: prod.updatedAt, ...stats(prod.descriptionHtml || '') };
  }
  const tid = 'gid://shopify/OnlineStoreTheme/189067198552';
  const t = await gql(`query($id: ID!) { theme(id: $id) { files(first: 1, filenames: ["templates/product.1to1-cam.json"]) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`, { id: tid });
  const node = t.theme.files.nodes[0];
  out.camTemplate = { sizeBytes: node.size, contentLen: node.body.content.length };
  const s = node.body.content.replace(/^\s*\/\*[\s\S]*?\*\//, '');
  try {
    const j = JSON.parse(s);
    const g = j.sections['main-product'].blocks['group_product_rjwCiM'];
    out.camTemplate.block_order = g.block_order;
    const liq = g.blocks['custom_liquid_details'] ? g.blocks['custom_liquid_details'].settings.liquid : '';
    out.camTemplate.detailsLen = liq.length;
    const d = liq;
    out.camTemplate.detailsStats = {
      two: (d.match(/2 business days/gi) || []).length,
      upTo7: (d.match(/up to 7 business days/gi) || []).length,
      nine: (d.match(/9[–&]*ndash;13|9[–-]13/gi) || []).length,
    };
  } catch (e) { out.camTemplate.parseError = e.message; }
  fs.writeFileSync('stores/tz10ag-fj/data/tmp-state-after-restore.json', JSON.stringify(out, null, 1), 'utf8');
  console.log(JSON.stringify(out, null, 1));
}
main().catch(e => { console.error('ERR ' + e.message); process.exit(1); });
