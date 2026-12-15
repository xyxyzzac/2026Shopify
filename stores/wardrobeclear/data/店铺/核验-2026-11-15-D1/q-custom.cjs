const fs=require('fs');const path=require('path');
const WS='C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const j=JSON.parse(fs.readFileSync(path.join(WS,'.tools/secrets/store-token.json'),'utf8'));
const q=`{ shop { name currencyCode } deliveryCustomizations(first:10){nodes{id title enabled functionId}} carrierServices(first:5){nodes{id name active}} markets(first:10){nodes{id name enabled}} }`;
(async()=>{const r=await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':String(j.access_token)},body:JSON.stringify({query:q})});const t=await r.text();fs.writeFileSync(path.join(__dirname,'admin-delivery-customizations.json'),t,'utf8');console.log(r.status,t.slice(0,1500));})();
