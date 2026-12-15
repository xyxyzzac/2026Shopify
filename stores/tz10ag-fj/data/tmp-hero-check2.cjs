const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
 const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:`query($id: ID!, $n: [String!]!){ theme(id:$id){ files(first:2, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`,variables:{id:'gid://shopify/OnlineStoreTheme/189067198552',n:['sections/home-hero-banner.liquid']}})});
 const j=await r.json();
 const c=j.data.theme.files.nodes[0].body.content;
 const imgs=[...c.matchAll(/<img[^>]*>/g)].map(m=>m[0].replace(/\s+/g,' ').slice(0,120));
 console.log('len='+c.length);
 console.log('imgTags='+imgs.length);
 imgs.forEach((s,i)=>console.log(' img'+i+': '+s));
 for(const pat of ['height: min(46vh, 440px)','height: 300px','home-hero-mobile','img_mb','object-position','max-width:340px']){
   console.log(pat+' -> '+(c.split(pat).length-1));
 }
})();
