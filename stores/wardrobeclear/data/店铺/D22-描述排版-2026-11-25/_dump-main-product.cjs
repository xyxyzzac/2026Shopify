const fs=require('fs'),path=require('path');
const root=path.resolve("C:/Users/zachary.liu/Desktop/6/2026shopify");
const tok=JSON.parse(fs.readFileSync(path.join(root,'.tools/secrets/store-token.json'),'utf8')).access_token;
const API='https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
(async()=>{
 const r=await fetch(`${API}/themes/190656872681/assets.json?asset%5Bkey%5D=sections/main-product.liquid`,{headers:{'X-Shopify-Access-Token':tok}});
 const j=await r.json();
 const v=j.asset.value;
 const out=path.join(root,'stores/wardrobeclear/data/店铺/D22-描述排版-2026-11-25/theme-190656872681-main-product.liquid.current');
 fs.writeFileSync(out,v,'utf8');
 const lines=v.split('\n');
 console.log('lines='+lines.length+' bytes='+Buffer.byteLength(v));
 lines.forEach((l,i)=>{ if(/pr-media-width|media_width|50%|hdt-product-media-wrapp/.test(l)) console.log((i+1)+': '+l.trim()); });
})();