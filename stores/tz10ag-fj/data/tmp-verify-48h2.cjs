const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const files=['templates/product.1to1.json','templates/product.1to1-cam.json','templates/product.1to1-motor.json','templates/product.1to1-curtain.json','templates/product.1to1-glow.json','templates/product.1to1-xmas.json','templates/product.1to1-proj.json','templates/product.json'];
const q=`query{theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(filenames:${JSON.stringify(files)}){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}} shop{shopPolicies{type body}}}`;
const cnt=(s,re)=>(s.match(re)||[]).length;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q})});const j=await r.json();
for(const n of j.data.theme.files.nodes){const c=n.body.content;
 console.log(n.filename.replace('templates/',''),'size='+n.size,'48h='+cnt(c,/Ships within 48 hours/g),'3bd='+cnt(c,/(?<![0-9–-])3 business days/g),'2bd='+cnt(c,/(?<![0-9–-])2 business days/g),'10bd='+cnt(c,/(?<![0-9–-])10 business days/g));}
const sp=j.data.shop.shopPolicies.find(p=>p.type==='SHIPPING');console.log('shippingPolicy len='+sp.body.length,'3bd='+cnt(sp.body,/(?<![0-9–-])3 business days/g),'2bd='+cnt(sp.body,/(?<![0-9–-])2 business days/g));
})();
