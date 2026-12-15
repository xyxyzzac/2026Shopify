const fs=require('fs'),path=require('path');
const root=path.resolve("C:/Users/zachary.liu/Desktop/6/2026shopify");
const tok=JSON.parse(fs.readFileSync(path.join(root,'.tools/secrets/store-token.json'),'utf8')).access_token;
const API='https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
(async()=>{
 for(const f of ['assets/base.css','assets/theme.css']){
  const r=await fetch(`${API}/themes/190656872681/assets.json?asset%5Bkey%5D=${encodeURIComponent(f)}`,{headers:{'X-Shopify-Access-Token':tok}});
  const j=await r.json(); const v=j.asset?j.asset.value:''; const lines=v.split('\n');
  console.log('=== '+f);
  lines.forEach((l,i)=>{
    if(/hdt-main-product-wrap|hdt-product-media-wrapps|hdt-product-info__list|hdt-row-grid\b|md\\:hdt-grid-cols-2/.test(l)){
      const ctx=lines.slice(Math.max(0,i-1),i+3).map((x,k)=>(i+k)+': '+x.trim()).join(' | ');
      console.log(ctx);
    }
  });
 }
})();