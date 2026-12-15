// Read-only: dump full media list for glomyx-motor-scent (and variants), to _work/motor-media.json
const fs = require('fs');
const store = JSON.parse(fs.readFileSync(String.raw`C:\Users\zachary.liu\Desktop\6\2026shopify\.tools\secrets\store-token-eu.json`, 'utf8'));
const token = store.access_token;
const url = 'https://tz10ag-fj.myshopify.com/admin/api/2025-10/graphql.json';
const Q = `query($q:String!){ products(first:5, query:$q){ nodes{
  handle title status descriptionHtml
  media(first:60){ nodes{ mediaContentType alt
    ... on MediaImage { id image{ url width height } }
    ... on Video { id }
  } }
  variants(first:30){ nodes{ id title price } }
} } }`;
(async () => {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query: Q, variables: { q: 'handle:glomyx-motor-scent' } }),
  }).then(x => x.json());
  if (r.errors) { console.log(JSON.stringify(r.errors).slice(0, 500)); return; }
  fs.writeFileSync(String.raw`C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28\_work\motor-media.json`, JSON.stringify(r.data, null, 1));
  for (const p of r.data.products.nodes) {
    console.log('==', p.handle, p.status, '| media:', p.media.nodes.length, '| variants:', p.variants.nodes.length);
    console.log('   title:', p.title);
    console.log('   descHtml len:', (p.descriptionHtml || '').length);
    p.media.nodes.forEach((m, i) => {
      console.log(`  ${i + 1}. ${m.mediaContentType} ${m.image ? m.image.width + 'x' + m.image.height : ''} ${m.image ? m.image.url : m.id}`);
      if (m.alt) console.log('      alt:', m.alt);
    });
    for (const v of p.variants.nodes) console.log('   var:', v.title, v.price);
  }
})();
