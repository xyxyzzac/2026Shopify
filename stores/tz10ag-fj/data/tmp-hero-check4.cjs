const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
 const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:`query($id: ID!, $n: [String!]!){ theme(id:$id){ files(first:2, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`,variables:{id:'gid://shopify/OnlineStoreTheme/189067198552',n:['sections/home-hero-banner.liquid']}})});
 const j=await r.json();
 const c=j.data.theme.files.nodes[0].body.content;
 const cnt=(p)=>c.split(p).length-1;
 console.log('len='+c.length);
 for(const p of ['Shop the collection','gmx-hero__cta','cta_label','cta_link','<img','home-hero-mobile','top: 48%','top: 4%','Christmas Promotion','countdown_end','display: none']) console.log(p+' -> '+cnt(p));
})();
