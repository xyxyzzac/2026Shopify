const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const p=await call('query{ productByHandle(handle:"glomyx-4k-64mp-flip-screen-digital-camera"){ descriptionHtml updatedAt } }');
 const d=p.data.productByHandle;
 console.log('updatedAt',d.updatedAt,'len',d.descriptionHtml.length);
 console.log(d.descriptionHtml.slice(0,900).replace(/\s+/g,' '));
 console.log('...TAIL...',d.descriptionHtml.slice(-500).replace(/\s+/g,' '));
 console.log('imgs',(d.descriptionHtml.match(/<img/g)||[]).length,'h2',(d.descriptionHtml.match(/<h2/g)||[]).length);
})();
