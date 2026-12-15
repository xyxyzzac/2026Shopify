const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{productByIdentifier(identifier:{handle:"brightmas-smart-balcony-lights"}){descriptionHtml}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const d=(await r.json()).data.productByIdentifier.descriptionHtml;
const i=d.indexOf('bm-clear-06');
console.log('--- around bm-clear-06 (900 chars before, 500 after) ---');
console.log(d.slice(Math.max(0,i-1200),i+700));
const j=d.indexOf('warehouse-glomyx-a-2048');
console.log('--- around warehouse-a ---');
console.log(d.slice(Math.max(0,j-900),j+400));
})();
