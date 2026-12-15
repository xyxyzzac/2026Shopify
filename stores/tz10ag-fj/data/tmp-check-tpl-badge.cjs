const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const files=['templates/product.1to1-glow.json','templates/product.1to1-curtain.json','templates/product.1to1-motor.json'];
 for(const fn of files){
  const f=await call('query($id:ID!,$n:[String!]){ theme(id:$id){ files(filenames:$n){ nodes{ filename size body{ ... on OnlineStoreThemeFileBodyText { content } } } } } }',{id:'gid://shopify/OnlineStoreTheme/189095772248',n:[fn]});
  const n=f.data.theme.files.nodes[0]; if(!n){console.log(fn+' MISSING');continue;}
  const b=n.body&&n.body.content||'';
  console.log(fn+' size='+n.size+' badge30='+(b.match(/30-day returns/g)||[]).length+' priceLine='+(b.match(/priceLine/g)||[]).length+' showPV='+JSON.stringify((b.match(/"show_price_variant"\s*:\s*(true|false)/g)||[])));
 }
})();
