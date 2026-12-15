const fs=require('fs'),path=require('path');
const ROOT='C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const tok=JSON.parse(fs.readFileSync(path.join(ROOT,'.tools/secrets/store-token.json'),'utf8'));
const H={'X-Shopify-Access-Token':tok.access_token,'Content-Type':'application/json'};
const GQL='https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const g=async(q,v)=>{const r=await fetch(GQL,{method:'POST',headers:H,body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
  const q1=`{ __type(name:"ProductInput"){ fields{ name type{kind name ofType{kind name}} } } }`;
  const a=await g(q1);
  const f=(a.data.__type.fields||[]).map(x=>x.name+':'+(x.type.name||(x.type.ofType&&x.type.ofType.name)||x.type.kind)+(x.type.kind==='LIST'?'['+(x.type.ofType&&x.type.ofType.name)+']':''));
  console.log('ProductInput fields:', f.join(', '));
  const q2=`{ __type(name:"Mutation"){ fields{ name args{ name type{kind name ofType{kind name}} } } } }`;
  const b=await g(q2);
  for(const n of ['productUpdate','productOptionsUpdate','productOptionsCreate']){
    const m=(b.data.__type.fields||[]).find(x=>x.name===n);
    if(m) console.log(n+'('+m.args.map(x=>x.name+':'+(x.type.name||(x.type.ofType&&x.type.ofType.name)||x.type.kind)).join(', ')+')');
    else console.log(n+': 不存在');
  }
  const q3=`{ __type(name:"OptionUpdateInput"){ fields{ name } } }`;
  const c=await g(q3);
  console.log('OptionUpdateInput fields:', c.data && c.data.__type ? c.data.__type.fields.map(x=>x.name).join(', ') : 'N/A');
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
