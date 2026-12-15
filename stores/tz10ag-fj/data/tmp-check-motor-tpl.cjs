const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const f=await call('query($id:ID!){ theme(id:$id){ files(first:1,filenames:["templates/product.1to1-motor.json"]){nodes{size body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 const c=f.data.theme.files.nodes[0].body.content;
 const cnt=(re)=>(c.match(re)||[]).length;
 console.log('size=',f.data.theme.files.nodes[0].size,'len=',c.length);
 console.log('gmx-was=',cnt(/gmx-was/g),'99,90=',cnt(/99,90/g),'99.90=',cnt(/99\.90/g),'compare_at_price=',cnt(/compare_at_price/g));
 console.log('swatch=',cnt(/swatch/gi),'dropdown=',cnt(/dropdown/gi),'select=',cnt(/<select/gi),'variant_style=',cnt(/"variant_style"/g));
 const m=c.match(/"type":"[a-z_]+"/g); console.log('blocks:', [...new Set(m||[])].join(' '));
})();
