const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const f=await call('query($id:ID!){ theme(id:$id){ files(first:5,filenames:["snippets/product-variant-options.liquid","sections/main-product.liquid"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 for(const n of f.data.theme.files.nodes){
  const c=n.body?n.body.content:'';
  console.log('==',n.filename,n.size);
  const m=c.match(/picker_type[\s\S]{0,700}/);
  if(m) console.log(m[0].slice(0,700));
  console.log('has <select:',/picker_type.{0,40}dropdown/i.test(c), '| dropdown mentions:',(c.match(/dropdown/gi)||[]).length);
 }
})();
