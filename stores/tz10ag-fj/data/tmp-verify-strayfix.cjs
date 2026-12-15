const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{productByIdentifier(identifier:{handle:"brightmas-smart-balcony-lights"}){descriptionHtml updatedAt}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const p=(await r.json()).data.productByIdentifier;const d=p.descriptionHtml;const c=x=>(d.match(x)||[]).length;
console.log('len',d.length,'bm06',c(/bm-clear-06/g),'whA',c(/warehouse-glomyx-a-2048/g),'fbclearClass',c(/class="fb-clear"/g),'cards',c(/fb-clear-card"/g),'pill',c(/fb-clear-pill/g),'img',c(/<img/g),'divOpen',c(/<div\b/g),'divClose',c(/<\/div>/g),'updated',p.updatedAt);
})();
