const fs=require('fs');const crypto=require('crypto');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const q=`query{shop{shopPolicies{type body}}}`;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q})});const j=await r.json();
for(const p of j.data.shop.shopPolicies){
 const sha=crypto.createHash('sha256').update(p.body).digest('hex').slice(0,16);
 const hits=[...p.body.matchAll(/(?<![0-9–-])2 business days/g)].map(m=>p.body.slice(Math.max(0,m.index-60),m.index+30).replace(/\s+/g,' '));
 console.log(p.type,'len='+p.body.length,'sha='+sha,'2bd='+hits.length);
 hits.forEach((h,i)=>console.log('   ['+i+'] ...'+h));
}
})();
