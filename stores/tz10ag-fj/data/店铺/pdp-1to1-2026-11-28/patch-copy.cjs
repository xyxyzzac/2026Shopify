const fs = require('fs');
const path = require('path');
const root = 'C:/Users/zachary.liu/Desktop/6/2026shopify';
const tok = JSON.parse(fs.readFileSync(root + '/.tools/secrets/store-token-glomyx.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
const outDir = path.join(root, 'stores/tz10ag-fj/data/店铺/pdp-1to1-2026-11-28');
const args = process.argv.slice(2);
const allow = args.includes('--allow-mutations');
const themeId = (args.find((a) => a.startsWith('--theme=')) || '').split('=')[1];
const themeGid = 'gid://shopify/OnlineStoreTheme/' + themeId;
async function gql(q, v) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q, variables: v }) });
  const j = await r.json();
  if (j.errors) console.log(JSON.stringify({ gql_errors: j.errors.map((e) => e.message).slice(0, 3) }));
  return j;
}
function strip(raw) { const i = raw.indexOf('{'); return i > 0 ? raw.slice(i) : raw; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function readFile(name) {
  const j = await gql(`query ($id: ID!, $n: [String!]!) { theme(id: $id) { files(filenames: $n) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`, { id: themeGid, n: [name] });
  const n = j.data && j.data.theme && j.data.theme.files.nodes[0];
  return n && n.body ? n : null;
}
(async () => {
  if (!themeId) { console.log('need --theme=<id>'); process.exit(2); }
  if (!allow) { console.log('REFUSED: need --allow-mutations'); process.exit(9); }
  let node = null;
  for (let i = 0; i < 30; i++) {
    node = await readFile('templates/product.1to1.json');
    if (node) { console.log('copy_ready_after_s=' + i * 2); break; }
    await sleep(2000);
  }
  if (!node) { console.log('copy_not_ready'); process.exit(3); }
  const obj = JSON.parse(strip(node.body.content));
  const sec = obj.sections['main-product'];
  if (!sec || !sec.blocks || !sec.blocks['group_product_rjwCiM']) { console.log('unexpected_template'); process.exit(3); }
  const media = sec.blocks['main-product'];
  const g = sec.blocks['group_product_rjwCiM'];
  const pb = g.blocks['custom_liquid_priceLine'];
  const before = pb.settings.liquid;
  media.settings.desktop_media_layout = 'thumbnail_bottom';
  const head = before.slice(0, before.indexOf('<script>'));
  pb.settings.liquid = head + `<script>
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
      var was = WAS[keyOf(cur)];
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
  const after = JSON.stringify(obj, null, 2);
  fs.writeFileSync(path.join(outDir, 'copy-' + themeId + '-product.1to1.before.json'), node.body.content, 'utf8');
  fs.writeFileSync(path.join(outDir, 'copy-' + themeId + '-product.1to1.after.json'), after, 'utf8');
  const up = await gql(`mutation ($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) { themeFilesUpsert(themeId: $themeId, files: $files) { upsertedThemeFiles { filename size } userErrors { field message } } }`, { themeId: themeGid, files: [{ filename: 'templates/product.1to1.json', body: { type: 'TEXT', value: after } }] });
  const r = up.data && up.data.themeFilesUpsert;
  console.log(JSON.stringify({ step: 'upsert', errors: r ? r.userErrors.map((e) => e.message).slice(0, 5) : null, upserted: r ? r.upsertedThemeFiles : null }));
  if (!r || r.userErrors.length) process.exit(3);
  await sleep(2500);
  const rb = await readFile('templates/product.1to1.json');
  const robj = JSON.parse(strip(rb.body.content));
  const rmedia = robj.sections['main-product'].blocks['main-product'];
  const rliq = robj.sections['main-product'].blocks['group_product_rjwCiM'].blocks['custom_liquid_priceLine'].settings.liquid;
  console.log(JSON.stringify({
    step: 'readback', theme: themeId, size: rb.size,
    layout: rmedia.settings.desktop_media_layout,
    has_159: rliq.includes('159,99'), has_142: rliq.includes('142,00'), has_139: rliq.includes('139,90'),
    blocks: robj.sections['main-product'].blocks['group_product_rjwCiM'].block_order.length
  }));
})();
