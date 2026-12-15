const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:4,filenames:["templates/product.1to1.json"]){nodes{body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
let s=(await r.json()).data.theme.files.nodes[0].body.content;
let t; try{t=JSON.parse(s)}catch(e){t=JSON.parse(s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/,''))}
const g=t.sections['main-product'].blocks['group_product_rjwCiM'].blocks;
for(const id of ['custom_liquid_priceLine','custom_liquid_trustRows','custom_liquid_returnsBadge','custom_liquid_promoBar']){
 const b=g[id]; const st=b.settings||{}; const keys=Object.keys(st);
 const code=st.custom_liquid||st.code||'';
 console.log('==',id,'keys',keys.join(','),'codelen',code.length);
 console.log(code.slice(0,500).replace(/\n/g,' | '));
 console.log('');
}
})();
