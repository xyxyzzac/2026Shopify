const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const q=`query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { id name files(first:2, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }`;
(async()=>{
 const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q,variables:{ids:['gid://shopify/OnlineStoreTheme/189067198552','gid://shopify/OnlineStoreTheme/189088039000'],n:['config/settings_data.json']}})});
 const j=await r.json();
 for(const n of j.data.nodes){
   const s=JSON.parse(n.files.nodes[0].body.content).current;
   console.log('=== '+n.id.split('/').pop()+' '+n.name);
   for(const k of ['hd_fweight','h1_size','h2_size','h3_size','h4_size','h1_size_mb','h2_size_mb','h3_size_mb','body_size','body_size_md','body_lh','heading_spacing','spacing_sections','pr_card_radius','pr_media_radius','text_color','text_secondary','border_color','grid_gap']) if(k in s) console.log('  '+k+' = '+JSON.stringify(s[k]));
   console.log('  keys='+Object.keys(s).length);
 }
})();
