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
(async () => {
  const themes = { MAIN_189060284504: 'gid://shopify/OnlineStoreTheme/189060284504', DROPDOWN_189060415576: 'gid://shopify/OnlineStoreTheme/189060415576', OLD_188964012120: 'gid://shopify/OnlineStoreTheme/188964012120' };
  const names = ['templates/product.json', 'sections/header-group.json', 'config/settings_data.json'];
  for (const [label, id] of Object.entries(themes)) {
    const r = await gql(Q, { id, names });
    if (!r.data) { console.log(label + ' ERR ' + JSON.stringify(r).slice(0, 200)); continue; }
    const files = {};
    for (const n of r.data.theme.files.nodes) files[n.filename] = n.body.content || '';
    const pj = files['templates/product.json'] || '';
    const parsed = JSON.parse(strip(pj));
    const g = parsed.sections['main-product'].blocks['group_product_rjwCiM'];
    const ship = g.blocks['custom_liquid_WpKrUN'];
    const shipLiquid = ship ? (ship.settings.liquid || '') : '';
    const m = shipLiquid.match(/free_shipping_threshold\s*=\s*(\d+)/);
    const out = {
      label,
      blocks: Object.keys(g.blocks).length,
      block_order: g.block_order.length,
      threshold: m ? m[1] : 'BLOCK_GONE',
      dollar_literal_in_ship: shipLiquid.includes('$'),
      b6cTB9_exists: Object.keys(g.blocks).includes('custom_liquid_b6cTB9'),
      JCkTRG: Object.keys(g.blocks).includes('custom_liquid_JCkTRG'),
      M84j8r: Object.keys(g.blocks).includes('custom_liquid_M84j8r'),
      badges: Object.keys(g.blocks).includes('product_badges_3qxfaW'),
      Fq6rGT: Object.keys(g.blocks).includes('custom_liquid_Fq6rGT'),
      color_picker_type: parsed.sections['main-product'].settings ? parsed.sections['main-product'].settings.color_picker_type : '(none)',
      has_lang_currency_header: /language|currency/i.test(files['sections/header-group.json'] || ''),
      settings_keys: Object.keys(JSON.parse(strip(files['config/settings_data.json'] || '{}')).current || {}).filter((k) => /lang|curr|locale/i.test(k))
    };
    console.log(JSON.stringify(out));
    fs.writeFileSync(path.join(dir, 'theme-compare-' + label + '.json'), JSON.stringify({ out, productJson: pj.slice(0, 0) }, null, 1), 'utf8');
  }
})();
