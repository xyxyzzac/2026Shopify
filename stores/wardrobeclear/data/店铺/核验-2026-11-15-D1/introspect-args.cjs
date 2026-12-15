const fs=require('fs'),path=require('path');
const WS='C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const j=JSON.parse(fs.readFileSync(path.join(WS,'.tools/secrets/store-token.json'),'utf8'));
const url='https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const Q=`{ __schema { mutationType { fields { name args { name type { name kind ofType { name kind } } } } } } }`;
(async()=>{
const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':String(j.access_token)},body:JSON.stringify({query:Q})});
const g=await r.json();
const want=['discountCodeDeactivate','discountCodeBulkDeactivate','discountCodeActivate','discountCodeBasicUpdate'];
for(const f of g.data.__schema.mutationType.fields){ if(!want.includes(f.name)) continue;
  console.log(f.name, JSON.stringify(f.args.map(a=>a.name+':'+a.type.name+(a.type.ofType?'('+a.type.kind+' '+a.type.ofType.name+')':'')))); }
})();
