const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const q='query($h:String!){ productByHandle(handle:$h){ id title status descriptionHtml options{name values} media(first:10){nodes{ id mediaContentType alt }} variants(first:30){nodes{ id title price compareAtPrice inventoryQuantity sku selectedOptions{name value} } } } }';
(async()=>{
 const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:{h:'motor-scent'}})});
 const j=await r.json(); const p=j.data.productByHandle;
 console.log('status='+p.status+' descLen='+(p.descriptionHtml||'').length);
 console.log('options='+JSON.stringify(p.options));
 console.log('variants='+p.variants.nodes.length);
 p.variants.nodes.slice(0,8).forEach(v=>console.log('  '+v.title+' | '+v.price+' | '+v.compareAtPrice+' | qty '+v.inventoryQuantity+' | sku '+v.sku));
 console.log('media='+p.media.nodes.length);
 p.media.nodes.forEach(m=>console.log('  '+m.mediaContentType+' alt='+JSON.stringify(m.alt)));
})();
