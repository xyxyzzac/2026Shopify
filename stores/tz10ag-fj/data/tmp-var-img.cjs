const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{productByIdentifier(identifier:{handle:"brightmas-smart-balcony-lights"}){media(first:12){nodes{... on MediaImage{image{url altText}}}} variants(first:3){nodes{id title image{url}}}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const j=await r.json();const p=j.data.productByIdentifier;
p.variants.nodes.forEach(v=>console.log(v.id,'|',v.title,'| img:',v.image&&v.image.url));
console.log('media count',p.media.nodes.length);
})();
