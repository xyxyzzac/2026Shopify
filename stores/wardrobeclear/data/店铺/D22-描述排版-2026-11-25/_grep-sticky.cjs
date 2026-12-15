const fs=require('fs'),path=require('path');
const root=path.resolve("C:/Users/zachary.liu/Desktop/6/2026shopify");
const tok=JSON.parse(fs.readFileSync(path.join(root,'.tools/secrets/store-token.json'),'utf8')).access_token;
const API='https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
const files=['assets/base.css','assets/theme.css','blocks/_product-medias.liquid','sections/main-product.liquid'];
(async()=>{
 for(const f of files){
  const r=await fetch(`${API}/themes/190656872681/assets.json?asset%5Bkey%5D=${encodeURIComponent(f)}`,{headers:{'X-Shopify-Access-Token':tok}});
  const j=await r.json(); const v=j.asset?j.asset.value:''; const lines=v.split('\n');
  console.log('=== '+f+' lines='+lines.length);
  lines.forEach((l,i)=>{
    if(/hdt-product-media-wrapps|hdt-product-media__main|position:\s*sticky|align-self/.test(l)) console.log((i+1)+': '+l.trim().slice(0,220));
  });
 }
})();