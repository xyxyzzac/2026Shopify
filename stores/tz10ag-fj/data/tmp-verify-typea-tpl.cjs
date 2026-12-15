const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const q=`query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { id files(first:9, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }`;
const crypto=require('crypto');
(async()=>{
 const names=['templates/product.1to1.json','templates/product.1to1-cam.json','templates/product.christmas.json'];
 const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q,variables:{ids:['gid://shopify/OnlineStoreTheme/189067198552','gid://shopify/OnlineStoreTheme/189088039000'],n:names}})});
 const j=await r.json();
 for(const n of j.data.nodes){ console.log('=== '+n.id.split('/').pop()); for(const f of n.files.nodes){ const c=f.body.content; console.log('  '+f.filename+' len='+c.length+' sha='+crypto.createHash('sha256').update(c).digest('hex').slice(0,12)+' show_price_variant_true='+c.split('\"show_price_variant\": true').length-1+' 30day='+c.split('30-day returns').length-1); } }
})();
