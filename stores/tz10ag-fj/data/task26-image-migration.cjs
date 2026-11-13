// Image migration executor for task-26.
// Usage: node task26-image-migration.cjs <planJson> --handles <comma|all> [--rebind] [--delete] [--verify] --out <resultJson>
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const REST = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07';
const planFile = process.argv[2];
const args = process.argv.slice(3);
const getArg = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const has = (name) => args.includes(name);
const handlesArg = getArg('--handles') || 'all';
const outFile = getArg('--out') || 'stores/tz10ag-fj/data/images/backup-2026-11-10/run-result.json';
const data = JSON.parse(fs.readFileSync(planFile, 'utf8'));
const all = data.plan;
const handles = handlesArg === 'all' ? all.map(p => p.handle) : handlesArg.split(',').map(s => s.trim());
const targets = all.filter(p => handles.includes(p.handle));
if (targets.length !== handles.length) throw new Error('handle mismatch: ' + handles.filter(h => !all.some(p => p.handle === h)));

async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query, variables }) });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch (e) { throw new Error('PARSE ' + t.slice(0, 300)); }
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 500));
  return j.data;
}
async function restDeleteImage(pid, imageId) {
  const r = await fetch(REST + '/products/' + pid + '/images/' + imageId + '.json', { method: 'DELETE', headers: { 'X-Shopify-Access-Token': token } });
  const t = await r.text();
  return { status: r.status, body: t.slice(0, 300) };
}
(async () => {
  const result = { ranAt: new Date().toISOString(), handles: targets.map(p => p.handle), steps: [] };
  for (const p of targets) {
    const pid = String(p.productId).split('/').pop();
    const rec = { handle: p.handle, productId: p.productId, rebind: null, delete: [], verify: null };
    if (has('--rebind')) {
      const variants = p.variants.map(v => ({ id: v.id, mediaId: p.newFirst.gid }));
      const d = await gql('mutation($productId: ID!, $variants: [ProductVariantsBulkInput!]!) { productVariantsBulkUpdate(productId: $productId, variants: $variants) { productVariants { id } userErrors { field message code } } }', { productId: p.productId, variants });
      rec.rebind = { count: variants.length, userErrors: d.productVariantsBulkUpdate.userErrors, returned: d.productVariantsBulkUpdate.productVariants.length };
    }
    if (has('--delete')) {
      for (const im of p.branded) {
        const res = await restDeleteImage(pid, im.id);
        rec.delete.push({ imageId: im.id, position: im.position, status: res.status, body: res.body });
      }
    }
    if (has('--normalize')) {
      const rr0 = await fetch(REST + '/products/' + pid + '/images.json?limit=250', { headers: { 'X-Shopify-Access-Token': token } });
      const ij0 = await rr0.json();
      const sorted = (ij0.images || []).slice().sort((a, b) => a.position - b.position);
      rec.normalize = [];
      for (let idx = 0; idx < sorted.length; idx++) {
        const want = idx + 1;
        if (sorted[idx].position === want) { rec.normalize.push({ id: String(sorted[idx].id), from: sorted[idx].position, to: want, skipped: true }); continue; }
        const rr = await fetch(REST + '/products/' + pid + '/images/' + sorted[idx].id + '.json', { method: 'PUT', headers: { 'X-Shopify-Access-Token': token, 'Content-Type': 'application/json' }, body: JSON.stringify({ image: { id: sorted[idx].id, position: want } }) });
        rec.normalize.push({ id: String(sorted[idx].id), from: sorted[idx].position, to: want, status: rr.status });
      }
    }
    if (has('--verify')) {
      const rr = await fetch(REST + '/products/' + pid + '/images.json?limit=250', { headers: { 'X-Shopify-Access-Token': token } });
      const ij = await rr.json();
      const imgs = (ij.images || []).map(im => ({ id: String(im.id), position: im.position, src: (im.src || '').split('/').pop(), alt: im.alt }));
      const vq = await gql('query($id: ID!) { product(id: $id) { id handle variants(first: 100) { nodes { id sku media(first: 5) { nodes { id } } image { id } } } } }', { id: p.productId });
      const vars = vq.product.variants.nodes;
      const vsummary = vars.map(v => ({ id: v.id, sku: v.sku, mediaIds: v.media.nodes.map(m => m.id), imageId: v.image && v.image.id }));
      rec.verify = { imageCount: imgs.length, images: imgs, firstImage: imgs[0] || null, variants: vsummary,
        allVariantsHaveMedia: vsummary.every(v => v.mediaIds.length > 0),
        allVariantsOnNewFirst: vsummary.every(v => v.mediaIds.length > 0 && v.mediaIds[0] === p.newFirst.gid),
        expectedImageCount: p.expectedAfter };
    }
    result.steps.push(rec);
    console.log(JSON.stringify(rec));
  }
  fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
  console.log('WROTE ' + outFile);
})().catch(e => { console.error('ERR ' + e.message); process.exit(1); });