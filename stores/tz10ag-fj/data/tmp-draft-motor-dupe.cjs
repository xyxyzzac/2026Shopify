const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const a=await call('query{ productByHandle(handle:"motor-scent"){ id handle status title } }');
 const p=a.data.productByHandle; console.log('before='+JSON.stringify(p));
 const m=await call('mutation($input:ProductInput!){ productUpdate(input:$input){ product{ id handle status title } userErrors{field message} } }',{input:{id:p.id,status:'DRAFT'}});
 console.log('update='+JSON.stringify(m.data.productUpdate));
 const b=await call('query{ productByHandle(handle:"motor-scent"){ id handle status } }');
 console.log('after='+JSON.stringify(b.data.productByHandle));
})();
