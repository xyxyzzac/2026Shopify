const fs=require('fs'),crypto=require('crypto');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{shop{shopPolicies{type body}} theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:3,filenames:["sections/header-group.json"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const j=await r.json(); if(j.errors){console.log(JSON.stringify(j.errors).slice(0,300));return;}
const p=j.data.shop.shopPolicies.find(x=>x.type==='SHIPPING_POLICY').body;
console.log('policy chars',p.length,'sha16',crypto.createHash('sha256').update(p).digest('hex').slice(0,16),'9-12',(p.match(/9–12/g)||[]).length,'9-13',(p.match(/9–13/g)||[]).length,'9-14',(p.match(/9–14/g)||[]).length,'10-18',(p.match(/10–18/g)||[]).length,'15-30',(p.match(/15–30/g)||[]).length);
const h=j.data.theme.files.nodes[0];const s=h.body.content;
console.log('header size',h.size,'main_menu',(s.match(/"main_menu"/g)||[]).length,'main_menu_mobile',(s.match(/"main_menu_mobile"/g)||[]).length,'cam',(s.match(/customer-account-main-menu/g)||[]).length);
const dir='stores/tz10ag-fj/data/desc-baseline-2026-11-29';console.log('baseline files',fs.readdirSync(dir).length, fs.readdirSync(dir).filter(f=>f.endsWith('.html')).length);
})();
