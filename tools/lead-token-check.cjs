
const fs=require('fs');
(async()=>{
 for (const [f,store] of [[storeToken='.tools/secrets/store-token.json','xhj8pg-ir.myshopify.com'], ['.tools/secrets/store-token-eu.json','tz10ag-fj.myshopify.com']]) {
   const tok=JSON.parse(fs.readFileSync(f,'utf8')).access_token;
   const r=await fetch('https://'+store+'/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok},body:JSON.stringify({query:'{ shop { name currencyCode myshopifyDomain plan{displayName} paymentSettings{supportedDigitalWallets currencyCode countryCode} } }'})});
   console.log(store, r.status, (await r.text()).slice(0,400));
 }
})();
