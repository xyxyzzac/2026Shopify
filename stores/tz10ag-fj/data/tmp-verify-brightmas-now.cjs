const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{productByIdentifier(identifier:{handle:"brightmas-smart-balcony-lights"}){id handle descriptionHtml updatedAt}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const j=await r.json(); if(j.errors){console.log(JSON.stringify(j.errors).slice(0,300));return;}
const d=j.data.productByIdentifier.descriptionHtml;const c=x=>(d.match(x)||[]).length;
console.log('chars',d.length,'fb-clear-card',c(/fb-clear-card/g),'pill',c(/fb-clear-pill/g),'media',c(/fb-clear-media/g),'svg',c(/<svg/g),'wh',c(/warehouse-glomyx-a-2048/g),'emma',c(/emma-720/g),'lucas',c(/lucas-720/g),'oldhours',c(/8:00 AM to 8:30 PM/g),'updated',j.data.productByIdentifier.updatedAt);
})();
