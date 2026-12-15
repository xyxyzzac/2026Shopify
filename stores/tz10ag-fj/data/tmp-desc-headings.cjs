const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{products(first:10,query:"handle:diy-led-pixel-curtain-lights OR handle:glowlume-lights OR handle:brightmas-smart-balcony-lights"){nodes{handle title descriptionHtml}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const j=await r.json();
for(const p of j.data.products.nodes){
 const d=p.descriptionHtml||'';
 const h2=[...d.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map(m=>m[1].replace(/<[^>]+>/g,'').trim());
 const h3=[...d.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map(m=>m[1].replace(/<[^>]+>/g,'').trim());
 console.log('==',p.handle,'len',d.length,'h2',h2.length,'h3',h3.length);
 console.log(' h2:',JSON.stringify(h2));
 console.log(' h3:',JSON.stringify(h3.slice(0,12)));
 console.log(' ship&ret',(d.match(/Shipping &amp; Returns/g)||[]).length,'10,000',(d.match(/10,000/g)||[]).length,'48 hours',(d.match(/48 hours/g)||[]).length);
}
})();
