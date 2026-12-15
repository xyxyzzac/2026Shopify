const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{productByIdentifier(identifier:{handle:"brightmas-smart-balcony-lights"}){descriptionHtml}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const d=(await r.json()).data.productByIdentifier.descriptionHtml;
console.log('len',d.length,'clear-copy',(d.match(/fb-clear-copy/g)||[]).length,'h2',(d.match(/<h2/g)||[]).length,'h3',(d.match(/<h3/g)||[]).length,'img',(d.match(/<img/g)||[]).length,'style',(d.match(/<style/g)||[]).length);
})();
