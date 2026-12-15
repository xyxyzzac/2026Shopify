const fs=require('fs'),path=require('path');
const root=path.resolve("C:/Users/zachary.liu/Desktop/6/2026shopify");
const tok=JSON.parse(fs.readFileSync(path.join(root,'.tools/secrets/store-token.json'),'utf8')).access_token;
const API='https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
(async()=>{
 for(const k of ['templates/product.json','sections/main-product.liquid']){
  const r=await fetch(`${API}/themes/190656872681/assets.json?asset%5Bkey%5D=${encodeURIComponent(k)}`,{headers:{'X-Shopify-Access-Token':tok}});
  const j=await r.json(); const a=j.asset;
  console.log(k+' updated_at='+a.updated_at+' size='+a.size+' checksum='+a.checksum);
 }
})();