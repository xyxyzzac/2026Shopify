const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
const files=['templates/product.1to1-cam.json','templates/product.1to1-proj.json','templates/product.1to1.json'];
(async()=>{
 const f=await call('query($id:ID!,$fn:[String!]!){ theme(id:$id){ files(first:5,filenames:$fn){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248',fn:files});
 for(const n of f.data.theme.files.nodes){
  const j=JSON.parse(n.body.content.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,''));
  const mp=j.sections['main-product'];
  const types=mp.block_order.map(id=>mp.blocks[id].type+(mp.blocks[id].settings&&mp.blocks[id].settings.liquid?'['+mp.blocks[id].settings.liquid.length+'ch]':''));
  console.log('\n'+n.filename, n.size);
  console.log(' sections:', Object.keys(j.sections).join(','));
  console.log(' blocks:', types.join(' | '));
  const all=JSON.stringify(j);
  for(const k of ['SHIPPING','CHAT WITH US','SECURE PAYMENTS','30-DAY RETURNS','CUSTOMER CARE','support@glomyx.com','What\'s in the','KEY FEATURES']) console.log('   ',k,'=',(all.split(k).length-1));
 }
})();
