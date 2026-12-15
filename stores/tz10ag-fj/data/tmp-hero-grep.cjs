const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
 const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:`query($id: ID!, $n: [String!]!){ theme(id:$id){ files(first:2, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`,variables:{id:'gid://shopify/OnlineStoreTheme/189067198552',n:['sections/home-hero-banner.liquid']}})});
 const j=await r.json();
 const c=j.data.theme.files.nodes[0].body.content;
 const lines=c.split('\n');
 lines.forEach((l,i)=>{ if(/This Deal Has Ended/.test(l)) console.log('line '+(i+1)+': '+l.trim().slice(0,200)); });
 console.log('---countdown blocks---');
 lines.forEach((l,i)=>{ if(/countdown_end|data-end|hidden/.test(l)) console.log((i+1)+': '+l.trim().slice(0,160)); });
})();
