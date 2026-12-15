const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{productByIdentifier(identifier:{handle:"brightmas-smart-balcony-lights"}){descriptionHtml}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const d=(await r.json()).data.productByIdentifier.descriptionHtml;
const imgs=[...d.matchAll(/<img[^>]*>/g)].map(m=>m.index);
imgs.forEach((pos,i)=>{const ctx=d.slice(Math.max(0,pos-700),pos+120).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');console.log('#'+(i+1),ctx.slice(-320));console.log('');});
})();
