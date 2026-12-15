const fs = require('fs');
const path = require('path');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
const MAIN = 'gid://shopify/OnlineStoreTheme/189061365848';
const outDir = path.join(root, 'stores/tz10ag-fj/data/店铺/pdp-1to1-2026-11-28');
const args = process.argv.slice(2);
const allow = args.includes('--allow-mutations');
const mode = (args.find((a) => a.startsWith('--mode=')) || '--mode=plan').split('=')[1];
function log(o) { console.log(JSON.stringify(o)); }
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  const j = await r.json();
  if (j.errors) { log({ gql_errors: j.errors.map((e) => e.message).slice(0, 3) }); }
  return j;
}
function strip(raw) { const i = raw.indexOf('{'); return i > 0 ? raw.slice(i) : raw; }
const WAS_LIQUID = (old) => {
  const start = '<style>';
  const idx = old.indexOf('<script>');
  const head = old.slice(0, idx);
  return head + `<script>
(function(){
  var H={{ product.handle | json }};
  var WAS={ "BOE100153-AB":"\\u20ac159,99 EUR", "Black":"\\u20ac142,00 EUR", "Pink":"\\u20ac139,90 EUR", "White":"\\u20ac139,90 EUR" };
  function f(c){ return '\\u20ac' + (c/100).toFixed(2).replace('.',',') + ' EUR'; }
  function keyOf(cur){ return (cur && cur.sku) ? String(cur.sku) : (cur ? String(cur.title) : ''); }
  fetch('/products/'+H+'.js').then(function(r){return r.json();}).then(function(p){
    function upd(){
      var v = new URLSearchParams(location.search).get('variant');
      var cur = p.variants.filter(function(x){return String(x.id)===String(v);})[0] || p.variants[0];
      var n = document.querySelector('.gmx-now'), w = document.querySelector('.gmx-was');
      if(!n||!w||!cur) return;
      n.textContent = f(cur.price);
      var k = keyOf(cur), was = WAS[k];
      if(was){ w.textContent = was; w.style.display=''; }
      else { w.style.display='none'; }
    }
    upd();
    document.addEventListener('change', upd, true);
    document.addEventListener('click', function(){ setTimeout(upd, 400); }, true);
    setInterval(upd, 900);
  }).catch(function(){});
})();
</script>`;
};
(async () => {
  // 1. 取现 MAIN 的 product.1to1.json
  const j = await gql(`query ($id: ID!, $n: [String!]!) { theme(id: $id) { files(filenames: $n) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`, { id: MAIN, n: ['templates/product.1to1.json'] });
  const node = j.data.theme.files.nodes[0];
  const raw = node.body.content;
  fs.writeFileSync(path.join(outDir, 'product.1to1.before.json'), raw, 'utf8');
  const obj = JSON.parse(strip(raw));
  const sec = obj.sections['main-product'];
  const media = sec.blocks['main-product'];
  const g = sec.blocks['group_product_rjwCiM'];
  const priceBlock = g.blocks['custom_liquid_priceLine'];
  const beforeLayout = media.settings.desktop_media_layout;
  const beforeLiquid = priceBlock.settings.liquid;
  media.settings.desktop_media_layout = 'thumbnail_bottom';
  priceBlock.settings.liquid = WAS_LIQUID(beforeLiquid);
  const after = JSON.stringify(obj, null, 2);
  fs.writeFileSync(path.join(outDir, 'product.1to1.after.json'), after, 'utf8');
  log({ step: 'prepare', mode, before_layout: beforeLayout, after_layout: media.settings.desktop_media_layout, before_liquid_len: beforeLiquid.length, after_liquid_len: priceBlock.settings.liquid.length, after_bytes: Buffer.byteLength(after) });
  if (mode === 'plan' || !allow) { log({ dry: true, note: 'pass --allow-mutations --mode=apply 才会写主题' }); return; }
  // 2. 复制 MAIN → 未发布副本
  let copyId = null;
  if (mode === 'apply') {
    const d = await gql(`mutation ($id: ID!, $name: String!) { themeDuplicate(id: $id, name: $name) { newTheme { id name role } userErrors { field message } } }`, { id: MAIN, name: 'pdp-1to1-v2-2026-11-28' });
    const nt = d.data && d.data.themeDuplicate && d.data.themeDuplicate.newTheme;
    if (!nt) { log({ err: 'duplicate_failed', detail: JSON.stringify(d).slice(0, 400) }); process.exit(3); }
    copyId = nt.id;
    log({ step: 'duplicated', copy_id: copyId.split('/').pop(), role: nt.role, name: nt.name });
  }
  const target = copyId || MAIN;
  if (!copyId) { log({ err: 'no_target' }); process.exit(3); }
  const up = await gql(`mutation ($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) { themeFilesUpsert(themeId: $themeId, files: $files) { upsertedThemeFiles { filename size } userErrors { field message } } }`, { themeId: target, files: [{ filename: 'templates/product.1to1.json', body: { type: 'TEXT', value: after } }] });
  const errs = (up.data && up.data.themeFilesUpsert && up.data.themeFilesUpsert.userErrors) || (up.errors ? [up.errors] : []);
  log({ step: 'upsert', user_errors: JSON.stringify(errs).slice(0, 300), upserted: JSON.stringify((up.data && up.data.themeFilesUpsert && up.data.themeFilesUpsert.upsertedThemeFiles) || null) });
  // 3. 回读
  const rb = await gql(`query ($id: ID!, $n: [String!]!) { theme(id: $id) { files(filenames: $n) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`, { id: target, n: ['templates/product.1to1.json'] });
  const rnode = rb.data.theme.files.nodes[0];
  const robj = JSON.parse(strip(rnode.body.content));
  const rmedia = robj.sections['main-product'].blocks['main-product'];
  const rliq = robj.sections['main-product'].blocks['group_product_rjwCiM'].blocks['custom_liquid_priceLine'].settings.liquid;
  fs.writeFileSync(path.join(outDir, 'product.1to1.readback.json'), rnode.body.content, 'utf8');
  log({
    step: 'readback', theme: target.split('/').pop(), size: rnode.size,
    layout: rmedia.settings.desktop_media_layout,
    has_static_159: rliq.includes('159,99'),
    has_static_142: rliq.includes('142,00'),
    block_order_len: robj.sections['main-product'].blocks['group_product_rjwCiM'].block_order.length,
    tabs: Object.keys(robj.sections['tabs'].blocks).length
  });
})();
