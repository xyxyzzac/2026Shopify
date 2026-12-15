const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const q='query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { id role files(first:2, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }';
(async()=>{
 const ids=['gid://shopify/OnlineStoreTheme/189088202840'];
 const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:{ids,n:['snippets/css-variables.liquid']}})});
 const j=await r.json(); const c=j.data.nodes[0].files.nodes[0].body.content;
 const hits=[...c.matchAll(/settings\.color_accent|settings\.accent_color|color_focus/g)].length;
 console.log('css-variables len='+c.length+' refs accent='+hits);
})();
