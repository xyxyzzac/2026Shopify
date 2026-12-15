const fs = require('fs');
const path = 'stores/tz10ag-fj/data/theme-1to1/';
const md = fs.readFileSync('stores/tz10ag-fj/变更单/2026-11-28-G3-两品整页1比1复刻变更单.md', 'utf8');
const blocks = [...md.matchAll(/```liquid\r?\n([\s\S]*?)```/g)].map(m => m[1]);
const priceLineNew = blocks[0];
const descSection = blocks[1];
fs.writeFileSync(path + 'priceline-new.liquid', priceLineNew, 'utf8');
fs.writeFileSync(path + 'desc-fullwidth.liquid', descSection, 'utf8');

let raw = fs.readFileSync(path + 'templates__product.1to1.json', 'utf8').replace(/^\/\*[\s\S]*?\*\//, '');
const j = JSON.parse(raw);

// T1: drop 4 sections
for (const k of ['breadcrumb', 'tabs', 'related-products', 'recently-products']) delete j.sections[k];
j.order = j.order.filter(k => k !== 'breadcrumb' && k !== 'tabs' && k !== 'related-products' && k !== 'recently-products');

// T5: add desc section right after main-product
j.sections['desc'] = { type: 'desc-fullwidth', settings: { padding_top: 24, padding_bottom: 60 } };
const i = j.order.indexOf('main-product');
j.order.splice(i + 1, 0, 'desc');

// T3: remove price block, replace priceLine liquid
const sec = j.sections['main-product'];
const g = sec.blocks['group_product_rjwCiM'];
delete g.blocks['product_price_VhBaXe'];
g.block_order = g.block_order.filter(k => k !== 'product_price_VhBaXe');
g.blocks['custom_liquid_priceLine'].settings.liquid = priceLineNew;

// T2 media layout
sec.blocks['main-product'].settings.desktop_media_layout = 'thumbnail_bottom';

// T4 buy button
const bb = g.blocks['product_buy_button_9gRLMx'].settings;
bb.show_price_variant = false;
bb.show_wishlist = false;
bb.show_compare = false;
bb.show_gift_card_recipient = false;

// T6 sticky off
sec.settings.sticky_atc = false;

fs.writeFileSync(path + 'product.1to1.v3.json', JSON.stringify(j, null, 2), 'utf8');

// ---- assertions 1-6 ----
const r = JSON.parse(fs.readFileSync(path + 'product.1to1.v3.json', 'utf8'));
const s = r.sections['main-product'];
const grp = s.blocks['group_product_rjwCiM'];
const out = {
  a1_sections: Object.keys(r.sections),
  a1_order: r.order,
  a2_price_block_gone: !('product_price_VhBaXe' in grp.blocks) && !grp.block_order.includes('product_price_VhBaXe'),
  a3_priceline: {
    len: grp.blocks['custom_liquid_priceLine'].settings.liquid.length,
    hasDataTypeSelector: grp.blocks['custom_liquid_priceLine'].settings.liquid.includes('[data-type="_product-price"]'),
    noIdSelector: !grp.blocks['custom_liquid_priceLine'].settings.liquid.includes('[id*="product_price'),
    has15999: grp.blocks['custom_liquid_priceLine'].settings.liquid.includes('15999'),
    has14200: grp.blocks['custom_liquid_priceLine'].settings.liquid.includes('14200'),
    has13990: grp.blocks['custom_liquid_priceLine'].settings.liquid.includes('13990'),
  },
  a4_media: s.blocks['main-product'].settings.desktop_media_layout,
  a4_sticky: s.settings.sticky_atc,
  a5_buy: [grp.blocks['product_buy_button_9gRLMx'].settings.show_price_variant, grp.blocks['product_buy_button_9gRLMx'].settings.show_wishlist, grp.blocks['product_buy_button_9gRLMx'].settings.show_compare, grp.blocks['product_buy_button_9gRLMx'].settings.show_gift_card_recipient, grp.blocks['product_buy_button_9gRLMx'].settings.show_dynamic_checkout],
  a6_desc_file: { len: descSection.length, hasProductDesc: descSection.includes('{{ product.description }}') },
  bytes: fs.statSync(path + 'product.1to1.v3.json').size,
};
console.log(JSON.stringify(out, null, 1));
