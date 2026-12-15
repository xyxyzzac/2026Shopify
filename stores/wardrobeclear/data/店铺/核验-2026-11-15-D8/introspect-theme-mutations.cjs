const fs=require('fs'),path=require('path');
const ROOT='C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const tok=JSON.parse(fs.readFileSync(path.join(ROOT,'.tools/secrets/store-token.json'),'utf8'));
const H={'X-Shopify-Access-Token':tok.access_token,'Content-Type':'application/json'};
(async()=>{
  const q=`{ __schema { mutationType { fields { name } } } }`;
  const r=await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json',{method:'POST',headers:H,body:JSON.stringify({query:q})});
  const j=await r.json();
  const names=(j.data&&j.data.__schema.mutationType.fields||[]).map(f=>f.name).filter(n=>/theme/i.test(n));
  console.log('THEME MUTATIONS:',names.join(', ')||'(none)');
  // 详细看 themeDuplicate / themeCreate 的参数
  for(const n of ['themeDuplicate','themeCreate','themeCopy']){
    const q2=`{ __type(name:"Mutation"){ fields(includeDeprecated:true){ name args { name type { kind name ofType { kind name } } } } } }`;
  }
  const q3=`{ __type(name:"Mutation"){ fields { name args { name type { kind name ofType{kind name} } } } } }`;
  const r3=await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json',{method:'POST',headers:H,body:JSON.stringify({query:q3})});
  const j3=await r3.json();
  for(const f of (j3.data.__type.fields||[]).filter(f=>/^theme(Duplicate|Create|Update|Publish)$/.test(f.name))){
    console.log(f.name+'(' + f.args.map(a=>a.name+':'+(a.type.name||(a.type.ofType&&a.type.ofType.name)||a.type.kind)).join(', ') + ')');
  }
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
