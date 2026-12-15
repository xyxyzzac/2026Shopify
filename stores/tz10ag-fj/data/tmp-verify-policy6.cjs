const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:'query{shop{shopPolicies{type body}}}'})});const j=await r.json();
const p=j.data.shop.shopPolicies.find(x=>x.type==='SHIPPING_POLICY');
const seg=p.body.slice(p.body.indexOf('Shipping time'),p.body.indexOf('Shipping time')+900);
console.log(seg.replace(/></g,'>\n<').replace(/<[^>]+>/g,' ').replace(/\s+/g,' '));
console.log('---9-12:',(p.body.match(/9–12/g)||[]).length,'9-13:',(p.body.match(/9–13/g)||[]).length,'9-14:',(p.body.match(/9–14/g)||[]).length);
})();
