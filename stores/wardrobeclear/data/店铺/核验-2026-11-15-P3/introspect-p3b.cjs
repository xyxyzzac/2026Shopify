const fs=require('fs'),path=require('path');
const ROOT='C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const tok=JSON.parse(fs.readFileSync(path.join(ROOT,'.tools/secrets/store-token.json'),'utf8'));
const H={'X-Shopify-Access-Token':tok.access_token,'Content-Type':'application/json'};
const GQL='https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const g=async(q,v)=>{const r=await fetch(GQL,{method:'POST',headers:H,body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
const fmt=t=>t.name||(t.ofType&&t.ofType.name)||t.kind;
(async()=>{
  for(const tn of ['ProductUpdateInput','OptionInput','ProductInput']){
    const a=await g(`query($n:String!){ __type(name:$n){ fields{ name type{kind name ofType{kind name}} isDeprecated deprecationReason } } }`,{n:tn});
    const t=a.data&&a.data.__type;
    if(!t){console.log(tn+': 类型不存在');continue;}
    const fs2=t.fields.map(x=>x.name+':'+fmt(x.type)+(x.isDeprecated?' (deprecated)':''));
    console.log(tn+':\n  '+fs2.join('\n  '));
  }
  const b=await g(`{ __type(name:"Mutation"){ fields{ name } } }`);
  const names=(b.data.__type.fields||[]).map(x=>x.name).filter(n=>/option/i.test(n));
  console.log('\n含 option 的 mutation:', names.join(', '));
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
