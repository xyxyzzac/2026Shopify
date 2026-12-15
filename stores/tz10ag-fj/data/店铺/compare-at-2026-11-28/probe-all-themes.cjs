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
function strip(raw) { const i = raw.indexOf('{'); return i > 0 ? raw.slice(i) : raw; }
(async () => {
  const t = await gql(`query { themes(first: 20) { nodes { id name role updatedAt } } }`);
  const themes = t.data.themes.nodes;
  console.log('=== themes (' + themes.length + ')');
  for (const x of themes) console.log((x.role === 'MAIN' ? 'MAIN ' : '     ') + x.id.split('/').pop() + ' ' + x.role.padEnd(11) + ' ' + x.updatedAt + '  ' + x.name);
  const out = [];
  for (const x of themes) {
    const r = await gql(`query ($id: ID!) { theme(id: $id) { files(filenames: ["templates/product.json"]) { nodes { body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`, { id: x.id });
    const node = r.data && r.data.theme && r.data.theme.files.nodes[0];
    if (!node || !node.body || !node.body.content) { console.log('  ' + x.id.split('/').pop() + ' product.json 读不到'); continue; }
    const pj = node.body.content;
    const parsed = JSON.parse(strip(pj));
    if (!parsed.sections || !parsed.sections['main-product'] || !parsed.sections['main-product'].blocks || !parsed.sections['main-product'].blocks['group_product_rjwCiM']) {
      out.push({ id: x.id.split('/').pop(), role: x.role, name: x.name, updatedAt: x.updatedAt, note: 'no main-product/group block (different template)' });
      continue;
    }
    const g = parsed.sections['main-product'].blocks['group_product_rjwCiM'];
    const ship = g.blocks['custom_liquid_WpKrUN'];
    const liquid = ship ? (ship.settings.liquid || '') : '';
    const m = liquid.match(/free_shipping_threshold\s*=\s*(\d+)/);
    const rec = {
      id: x.id.split('/').pop(), role: x.role, name: x.name, updatedAt: x.updatedAt,
      blocks: Object.keys(g.blocks).length, order: g.block_order.length,
      threshold: m ? Number(m[1]) : null,
      dollar_literal: /\$\{\{|\$59|over \$/.test(liquid),
      promo_offer_block: Object.keys(g.blocks).includes('custom_liquid_Fq6rGT'),
      limited_offer: /LIMITED OFFER/.test(pj),
      has_b6cTB9: Object.keys(g.blocks).includes('custom_liquid_b6cTB9'),
      has_JCkTRG: Object.keys(g.blocks).includes('custom_liquid_JCkTRG'),
      has_M84j8r: Object.keys(g.blocks).includes('custom_liquid_M84j8r'),
      has_badges: Object.keys(g.blocks).includes('product_badges_3qxfaW'),
      ship_order_index: g.block_order.indexOf('custom_liquid_WpKrUN')
    };
    out.push(rec);
  }
  fs.writeFileSync(path.join(dir, 'themes-pdp-now.json'), JSON.stringify(out, null, 1), 'utf8');
  console.log('\n=== product.json 关键指标');
  for (const r of out) console.log(JSON.stringify(r));
})();
