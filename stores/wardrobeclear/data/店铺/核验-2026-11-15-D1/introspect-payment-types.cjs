const fs=require('fs'),path=require('path');
const WS='C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const j=JSON.parse(fs.readFileSync(path.join(WS,'.tools/secrets/store-token.json'),'utf8'));
const url='https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const Q=`{ t1:__type(name:"PaymentSettings"){fields{name type{name kind ofType{name}}}} t2:__type(name:"Market"){fields{name type{name kind ofType{name}}}} }`;
(async()=>{
const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':String(j.access_token)},body:JSON.stringify({query:Q})});
const g=await r.json();
for(const k of ['t1','t2']){const t=g.data[k];console.log('==',k,t.name);console.log(t.fields.map(f=>f.name+':'+(f.type.name||(f.type.ofType&&f.type.ofType.name))).join(', '));}
})();
