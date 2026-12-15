const fs=require('fs'),path=require('path');
const ROOT='C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const tok=JSON.parse(fs.readFileSync(path.join(ROOT,'.tools/secrets/store-token.json'),'utf8'));
const H={'X-Shopify-Access-Token':tok.access_token,'Content-Type':'application/json'};
(async()=>{
  const q=`{ __type(name:"DeliveryCountryCodeOrRestOfWorld"){ kind fields{ name type{ kind name ofType{ kind name } } } } }`;
  const r=await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json',{method:'POST',headers:H,body:JSON.stringify({query:q})});
  const j=await r.json();
  const t=j.data.__type;
  console.log('kind='+t.kind);
  for(const f of t.fields||[]) console.log('  '+f.name+' → '+(f.type.name||(f.type.ofType&&f.type.ofType.name)||f.type.kind));
})();
