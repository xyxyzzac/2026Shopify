const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const files=['templates/product.1to1.json','templates/product.1to1-cam.json','templates/product.1to1-motor.json','templates/product.1to1-curtain.json','templates/product.1to1-glow.json','templates/product.1to1-xmas.json','templates/product.1to1-proj.json'];
const q=`query($f:String!){theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(filenames:[$f]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
(async()=>{
 for(const f of files){
  const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:{f}})});
  const j=await r.json(); const n=j.data.theme.files.nodes[0]; if(!n){console.log(f,'MISSING',JSON.stringify(j.errors||'').slice(0,100));continue;}
  const c=n.body.content; const m=(re)=>(c.match(re)||[]).length;
  console.log(`${f} size=${n.size} ships=${m(/Ships within/g)} freeShip=${m(/Free shipping/g)} worldwide=${m(/Worldwide delivery/g)} ret30=${m(/30-day returns/g)} secure=${m(/Secure payments/g)} 3bd=${m(/3 business days/g)} 2bd=${m(/2 business days/g)} 48h=${m(/48 hours/g)} addCartPrice=${m(/Add to cart - /g)} showPriceVariantTrue=${m(/"show_price_variant":\s*true/g)} returnsBadge=${m(/returnsBadge/g)}`);
 }
})();

