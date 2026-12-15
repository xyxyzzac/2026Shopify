const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const q=`query{menus(first:10){nodes{id handle title items{title url items{title url}}}}} theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(filenames:["sections/header-group.json","sections/header.liquid"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q})});const j=await r.json();
for(const m of j.data.menus.nodes){console.log(m.handle,'|',m.title,'|',JSON.stringify(m.items.map(i=>i.title+' -> '+i.url)));}
for(const f of j.data.theme.files.nodes){const c=f.body.content;const hits=[...c.matchAll(/menu[^,"]{0,30}/g)].map(x=>x[0]).slice(0,12);console.log(f.filename,'size='+f.size,'menuHits='+JSON.stringify(hits));}
})();
