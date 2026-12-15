const fs=require('fs'),path=require('path');
const root=path.resolve("C:/Users/zachary.liu/Desktop/6/2026shopify");
const tok=JSON.parse(fs.readFileSync(path.join(root,'.tools/secrets/store-token.json'),'utf8')).access_token;
const API='https://xhj8pg-ir.myshopify.com/admin/api/2025-10';
(async()=>{
 const g=await fetch(`${API}/graphql.json`,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok},body:JSON.stringify({query:'{ themes(first:20){ nodes{ id name role } } }'})});
 const gj=await g.json();
 if(gj.errors) console.log('GQLERR '+JSON.stringify(gj.errors).slice(0,300));
 else gj.data.themes.nodes.forEach(t=>console.log('theme '+t.id.split('/').pop()+' | '+t.role+' | '+t.name));
 const r=await fetch(`${API}/themes/190656872681/assets.json?asset%5Bkey%5D=templates%2Fproduct.json`,{headers:{'X-Shopify-Access-Token':tok}});
 const j=await r.json();
 if(j.asset){ const t=JSON.parse(j.asset.value); console.log('copy_layout='+t.sections['main-product'].blocks['main-product'].settings.desktop_media_layout+' updated='+j.asset.updated_at); }
 else console.log('copy_asset_status='+r.status);
})();