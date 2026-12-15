const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const q=`query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { id name files(first:2, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }`;
const strip=(c)=>JSON.parse(c.replace(/^\s*\/\*[\s\S]*?\*\//,''));
(async()=>{
 const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q,variables:{ids:['gid://shopify/OnlineStoreTheme/189067198552','gid://shopify/OnlineStoreTheme/189088039000'],n:['config/settings_data.json']}})});
 const j=await r.json();
 const out={};
 for(const n of j.data.nodes){
   const s=strip(n.files.nodes[0].body.content).current;
   out[n.id.split('/').pop()]=s;
   console.log('=== '+n.id.split('/').pop()+' '+n.name+' keys='+Object.keys(s).length);
   for(const k of ['hd_fweight','h1_size','h2_size','h3_size','h4_size','h1_size_mb','h2_size_mb','h3_size_mb','body_size','body_size_md','body_lh','heading_spacing','spacing_sections','pr_card_radius','pr_media_radius','text_color','text_secondary','border_color']) if(k in s) console.log('  '+k+' = '+JSON.stringify(s[k]));
 }
 const [a,b]=['189067198552','189088039000'].map(x=>out[x]);
 const diff=[]; for(const k of new Set([...Object.keys(a),...Object.keys(b)])) if(JSON.stringify(a[k])!==JSON.stringify(b[k])) diff.push(k+' : '+JSON.stringify(a[k])+' -> '+JSON.stringify(b[k]));
 console.log('\nDIFF KEYS ('+diff.length+'):'); diff.forEach(d=>console.log('  '+d));
})();
