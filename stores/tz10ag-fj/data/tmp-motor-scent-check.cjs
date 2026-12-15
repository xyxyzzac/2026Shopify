const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const q='query($h:String!){ productByHandle(handle:$h){ title descriptionHtml productType tags } }';
(async()=>{
 const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:{h:'motor-scent'}})});
 const j=await r.json(); const p=j.data.productByHandle;
 const d=(p.descriptionHtml||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
 console.log('title='+p.title);
 console.log('type='+p.productType+' tags='+JSON.stringify(p.tags));
 console.log('descLen='+d.length);
 console.log('humid='+/humid/i.test(d)+' water='+/water|mist|spray|diffus/i.test(d)+' car='+/car|vehicle|vent/i.test(d));
 console.log('head='+d.slice(0,400));
})();
