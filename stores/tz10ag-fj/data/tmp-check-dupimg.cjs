const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{productByIdentifier(identifier:{handle:"brightmas-smart-balcony-lights"}){descriptionHtml media(first:30){nodes{... on MediaImage{id image{url altText width height}}}}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const j=await r.json(); if(j.errors){console.log(JSON.stringify(j.errors).slice(0,400));return;}
const p=j.data.productByIdentifier; const d=p.descriptionHtml;
const m=d.match(/<img[^>]*>/g)||[];
console.log('desc imgs',m.length);
m.forEach((s,i)=>{const u=(s.match(/src="([^"]+)"/)||[])[1];console.log(i+1,u)});
console.log('media');
p.media.nodes.forEach((n,i)=>{if(n&&n.image)console.log(i+1,n.image.url,'| alt:',n.image.altText,'|',n.image.width+'x'+n.image.height)});
})();
