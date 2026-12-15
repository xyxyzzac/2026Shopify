const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10`;

async function gql(query, variables) {
  const r = await fetch(`${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok },
    body: JSON.stringify({ query, variables })
  });
  const j = await r.json();
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 300));
  return j.data;
}

function skeleton(html, maxTags) {
  const tags = html.match(/<[^>]+>/g) || [];
  return tags.slice(0, maxTags).join('');
}

function analyze(html) {
  const imgs = html.match(/<img[^>]*>/gi) || [];
  const srcHosts = {};
  for (const t of imgs) {
    const m = t.match(/src=["']([^"']+)["']/i);
    if (!m) { srcHosts['(no src)'] = (srcHosts['(no src)'] || 0) + 1; continue; }
    try { const h = new URL(m[1], 'https://x').host; srcHosts[h] = (srcHosts[h] || 0) + 1; } catch (e) { srcHosts['(bad url)'] = (srcHosts['(bad url)'] || 0) + 1; }
  }
  const bigPad = (html.match(/padding(?:-top|-bottom)?\s*:\s*(\d{2,4})px/gi) || []).slice(0, 12);
  const bigMargin = (html.match(/margin(?:-top|-bottom)?\s*:\s*(\d{2,4})px/gi) || []).slice(0, 12);
  const heights = (html.match(/(?:min-)?height\s*:\s*(\d{2,4})(px|vh)/gi) || []).slice(0, 12);
  const wrappers = (html.match(/class=["'][^"']*(container|wrapper|section|block|spacer|empty)[^"']*["']/gi) || []).slice(0, 12);
  return { imgCount: imgs.length, srcHosts, bigPad, bigMargin, heights, wrappers };
}

(async () => {
  const handles = [
    'shecurve-faja-shapewear-bodysuit-for-women-1732131533229822183e1c4e5ae-4c5b-4a91-91d5-511dca77c855',
    'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants'
  ];
  for (const h of handles) {
    const q = `query($q: String!) { products(first: 1, query: $q) { nodes { handle title descriptionHtml } } }`;
    const d = await gql(q, { q: 'handle:' + h });
    const p = d.products.nodes[0];
    if (!p) { console.log('=== ' + h + ' NOT FOUND'); continue; }
    console.log('\n===== ' + p.handle.slice(0, 70) + ' (len=' + p.descriptionHtml.length + ')');
    console.log(JSON.stringify(analyze(p.descriptionHtml)));
    console.log('SKELETON: ' + skeleton(p.descriptionHtml, 60).slice(0, 1400));
    const firstImg = (p.descriptionHtml.match(/<img[^>]*>/i) || [''])[0];
    console.log('FIRST_IMG: ' + firstImg.slice(0, 300));
  }

  // homepage carousel section detail
  const r = await fetch(`${API}/themes/190232166633/assets.json?asset%5Bkey%5D=templates%2Findex.json`, { headers: { 'X-Shopify-Access-Token': tok } });
  const aj = await r.json();
  const j = JSON.parse(aj.asset.value);
  for (const key of ['featured_collection_carousel_7FmHaD', 'featured_collection_carousel_ViDM6V']) {
    const s = j.sections[key];
    console.log('\n=== ' + key + ' settings=' + JSON.stringify(s.settings).slice(0, 1200));
    if (s.block_order) console.log('block_order=' + JSON.stringify(s.block_order));
  }
  const cols = await gql(`query { collections(first: 10) { nodes { id handle title sortOrder productsCount { count } } } }`);
  for (const c of cols.collections.nodes) console.log(`collection ${c.handle} | sort=${c.sortOrder} | count=${c.productsCount.count} | id=${c.id}`);
})().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });
