const fs=require('fs'),path=require('path');
const root=path.resolve("C:/Users/zachary.liu/Desktop/6/2026shopify");
const tok=JSON.parse(fs.readFileSync(path.join(root,'.tools/secrets/store-token.json'),'utf8')).access_token;
const API='https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
(async()=>{
 const r=await fetch(`${API}/themes/190656872681/assets.json?asset%5Bkey%5D=assets/base.css`,{headers:{'X-Shopify-Access-Token':tok}});
 const j=await r.json();
 const lines=j.asset.value.split('\n');
 fs.writeFileSync(path.join(root,'stores/wardrobeclear/data/店铺/D22-描述排版-2026-11-25/base-css-2630-2690.txt'), lines.slice(2625,2692).map((l,i)=>(2626+i)+': '+l).join('\n'),'utf8');
 console.log('total_lines='+lines.length);
 console.log(lines.slice(2625,2692).map((l,i)=>(2626+i)+': '+l).join('\n'));
})();