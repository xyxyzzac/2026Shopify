const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const q=`query{shop{shopPolicies{type body}}}`;
const cnt=(s,re)=>(s.match(re)||[]).length;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q})});const j=await r.json();
for(const p of j.data.shop.shopPolicies){console.log(p.type,'len='+p.body.length,'2bd='+cnt(p.body,/(?<![0-9–-])2 business days/g),'3bd='+cnt(p.body,/(?<![0-9–-])3 business days/g),'48h='+cnt(p.body,/48 hours/g));}
})();
