const fs=require('fs'),path=require('path');
const ROOT='C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const tok=JSON.parse(fs.readFileSync(path.join(ROOT,'.tools/secrets/store-token.json'),'utf8'));
const H={'X-Shopify-Access-Token':tok.access_token,'Content-Type':'application/json'};
(async()=>{
  const q=`{ __type(name:"Mutation"){ fields(includeDeprecated:true){ name type { name } } } }`;
  const r=await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json',{method:'POST',headers:H,body:JSON.stringify({query:q})});
  const j=await r.json();
  const f=(j.data.__type.fields||[]).find(x=>x.name==='themeDuplicate');
  console.log('themeDuplicate ->', f && f.type && f.type.name);
  const t=f.type.name;
  const q2=`query($n:String!){ __type(name:$n){ fields{ name type{ kind name ofType{kind name} } } } }`;
  const r2=await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json',{method:'POST',headers:H,body:JSON.stringify({query:q2,variables:{n:t}})});
  const j2=await r2.json();
  console.log('payload fields:', JSON.stringify(j2.data.__type.fields.map(x=>x.name+':'+(x.type.name||x.type.ofType&&x.type.ofType.name))));
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
