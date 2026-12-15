const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const f=await call('query($id:ID!){ theme(id:$id){ files(first:2,filenames:["templates/product.1to1-curtain.json","templates/product.1to1-glow.json"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 for(const n of f.data.theme.files.nodes){
  let c=n.body.content.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,'');
  const j=JSON.parse(c);
  const mp=j.sections['main-product'];
  const g=mp.blocks['group_product_rjwCiM']||mp.blocks[Object.keys(mp.blocks)[0]];
  console.log(n.filename, n.size, '| order=', JSON.stringify(g.block_order));
  const pl=g.blocks['custom_liquid_priceLine'];
  console.log('  priceLine was:', (pl.settings.liquid.match(/assign was = \d+/g)||[]).join(','), '| box:', (pl.settings.liquid.match(/line-through/g)||[]).length);
 }
})();
