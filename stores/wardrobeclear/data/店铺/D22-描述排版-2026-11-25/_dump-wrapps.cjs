const fs=require('fs'),path=require('path');
const root=path.resolve("C:/Users/zachary.liu/Desktop/6/2026shopify");
const tok=JSON.parse(fs.readFileSync(path.join(root,'.tools/secrets/store-token.json'),'utf8')).access_token;
const API='https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
(async()=>{
 const r=await fetch(`${API}/themes/190656872681/assets.json?asset%5Bkey%5D=assets/base.css`,{headers:{'X-Shopify-Access-Token':tok}});
 const j=await r.json(); const lines=j.asset.value.split('\n');
 const out=[];
 lines.forEach((l,i)=>{
   if(/^\s*\.hdt-product-media-wrapps/.test(l)||/^\s*\.hdt-product-info__list\s*\{/.test(l)){
     out.push(lines.slice(Math.max(0,i-2),i+6).map((x,k)=>(Math.max(0,i-2)+k+1)+': '+x).join('\n')+'\n---');
   }
 });
 const f=path.join(root,'stores/wardrobeclear/data/店铺/D22-描述排版-2026-11-25/base-css-wrapps-rules.txt');
 fs.writeFileSync(f,out.join('\n'),'utf8');
 console.log('blocks='+out.length);
 console.log(out.join('\n').slice(0,3000));
})();