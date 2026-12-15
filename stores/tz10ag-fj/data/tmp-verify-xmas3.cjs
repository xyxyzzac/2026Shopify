const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const p=await call('query{ productByHandle(handle:"christmas"){ descriptionHtml } }');
 const d=p.data.productByHandle.descriptionHtml;
 const tags=d.match(/<h[23][^>]*>[\s\S]{0,60}/g)||[];
 tags.forEach((t,i)=>console.log(i, t.replace(/\s+/g,' ').slice(0,80)));
 console.log('--- style blocks:',(d.match(/<style/g)||[]).length,'script:',(d.match(/<script/g)||[]).length);
})();
