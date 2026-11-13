const fs=require('fs');
(async()=>{
 for (const [name,file,store] of [['wc','.tools/secrets/store-token.json','xhj8pg-ir.myshopify.com'],['eu','.tools/secrets/store-token-eu.json','tz10ag-fj.myshopify.com']]) {
  const j=JSON.parse(fs.readFileSync(file,'utf8'));
  const tok=j.access_token||j.token||j.admin_token||'';
  try {
    const r=await fetch('https://'+store+'/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok},body:JSON.stringify({query:'{ shop { name myshopifyDomain currencyCode } }'})});
    console.log(name, r.status, (await r.text()).slice(0,300));
  } catch(e){ console.log(name,'ERR',e.message); }
 }
})();