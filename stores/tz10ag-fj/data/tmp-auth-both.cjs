const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const W=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
(async()=>{
for(const [name,shop,tok] of [['GLOMYX','tz10ag-fj',G],['WC','xhj8pg-ir',W]]){
 const r=await fetch(`https://${shop}.myshopify.com/admin/api/2025-07/graphql.json`,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok},body:JSON.stringify({query:'{shop{name myshopifyDomain}}'})});
 const t=await r.text(); console.log(name, r.status, t.slice(0,160));
}})();
