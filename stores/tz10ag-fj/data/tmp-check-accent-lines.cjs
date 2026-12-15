const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const q='query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { files(first:2, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }';
(async()=>{
 const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:{ids:['gid://shopify/OnlineStoreTheme/189088202840'],n:['snippets/css-variables.liquid']}})});
 const j=await r.json(); const c=j.data.nodes[0].files.nodes[0].body.content;
 c.split('\n').forEach((l,i)=>{ if(/color_accent|accent_color|color_focus/.test(l)) console.log((i+1)+': '+l.trim()); });
})();
