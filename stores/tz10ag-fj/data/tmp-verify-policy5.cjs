const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:'query{shop{shopPolicies{type body}}}'})});const j=await r.json();
for(const p of j.data.shop.shopPolicies){ if(!/SHIPPING|REFUND/.test(p.type))continue;
 console.log('=== '+p.type);
 for(const m of p.body.matchAll(/business days/g)){
   const s=p.body.slice(Math.max(0,m.index-70),m.index+14).replace(/\s+/g,' ').replace(/<[^>]+>/g,'');
   console.log('  ...'+s);
 }
}
})();
