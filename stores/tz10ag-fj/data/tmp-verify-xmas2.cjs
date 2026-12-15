const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const p=await call('query{ productByHandle(handle:"christmas"){ descriptionHtml variants(first:5){nodes{sku price compareAtPrice inventoryQuantity selectedOptions{name value}}} templateSuffix } }');
 const d=p.data.productByHandle;
 console.log('suffix:',d.templateSuffix,'| descLen:',d.descriptionHtml.length);
 for(const t of ['h2','h3','<p','<img']) console.log(' ',t,'=',(d.descriptionHtml.match(new RegExp(t.replace('<','<'),'g'))||[]).length);
 console.log('Shipping & Returns:',(d.descriptionHtml.match(/Shipping &amp; Returns/g)||[]).length);
 d.variants.nodes.forEach(v=>console.log('  ',v.selectedOptions[0].value,'|',v.sku,'|',v.price,'/',v.compareAtPrice,'|',v.inventoryQuantity));
 const f=await call('query($id:ID!){ theme(id:$id){ files(first:1,filenames:["templates/product.1to1-xmas.json"]){nodes{size body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 const n=f.data.theme.files.nodes[0]; const j=JSON.parse(n.body.content.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,''));
 const g=j.sections['main-product'].blocks[Object.keys(j.sections['main-product'].blocks)[0]];
 console.log('tpl size:',n.size,'| order:',g.block_order.join(' → '));
})();
