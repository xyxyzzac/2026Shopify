const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const API='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
async function gql(q,v){ const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token},body:JSON.stringify({query:q,variables:v})}); const t=await r.text(); const j=JSON.parse(t); if(j.errors) throw new Error(JSON.stringify(j.errors).slice(0,700)); return j.data; }
(async()=>{
  const targets=[
    ['gid://shopify/Product/15521504690328','whimsical-christmas-elf-tree-decor'], // placeholder adjusted below
  ];
  // read ids from files metadata? use env file
  const meta=JSON.parse(fs.readFileSync('stores/tz10ag-fj/data/queries/q-task48-product-updates.json','utf8'));
  const out=[];
  for (const m of meta) {
    const body=fs.readFileSync('stores/tz10ag-fj/data/products/task48/'+m.handle+'-after.html','utf8');
    const d=await gql('mutation($product: ProductUpdateInput!){ productUpdate(product:$product){ product{id handle} userErrors{field message} } }',{product:{id:m.id,descriptionHtml:body}});
    out.push({handle:m.handle,userErrors:d.productUpdate.userErrors}); console.log(JSON.stringify(out[out.length-1]));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task48-product-update-results.json',JSON.stringify(out,null,1));
})().catch(function(e){console.error('ERR '+e.message);process.exit(1);});