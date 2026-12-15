const fs=require('fs'),path=require('path');
const root=path.resolve("C:/Users/zachary.liu/Desktop/6/2026shopify");
const tok=JSON.parse(fs.readFileSync(path.join(root,'.tools/secrets/store-token.json'),'utf8')).access_token;
const API='https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
(async()=>{
 const r=await fetch(`${API}/themes/190656872681/assets.json?asset%5Bkey%5D=sections/main-product.liquid`,{headers:{'X-Shopify-Access-Token':tok}});
 const j=await r.json(); const lines=j.asset.value.split('\n');
 const idx=lines.findIndex(l=>l.includes('align-self: start'));
 console.log('align_self_line='+(idx+1)+' total='+lines.length);
 console.log(lines.slice(0,8).join('\n'));
})();