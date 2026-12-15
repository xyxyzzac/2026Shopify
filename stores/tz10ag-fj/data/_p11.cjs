const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)console.log("GQLERR",JSON.stringify(j.errors).slice(0,300));return j;};
(async()=>{
 // 1) our index.json
 const f=await gql(`query{theme(id:"gid://shopify/OnlineStoreTheme/189062381656"){files(filenames:["templates/index.json"],first:1){nodes{body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`);
 const body=f.data.theme.files.nodes[0].body;
 let raw=body.content || await (await fetch(body.url)).text();
 raw=raw.replace(/^\/\*[\s\S]*?\*\/\s*/,"");
 const j=JSON.parse(raw);
 console.log("index sections count",j.sections?Object.keys(j.sections).length:0);
 console.log("order:",JSON.stringify(j.order));
 for(const id of (j.order||[])){
   const s=j.sections[id];
   console.log("SEC",id,"type="+s.type,"disabled="+s.disabled,"blocks="+Object.keys(s.blocks||{}).length);
 }
 // 2) collections
 const c=await gql(`query{collections(first:60){nodes{id handle title productsCount{count} image{url}}}}`);
 const cols=c.data.collections.nodes;
 console.log("collections",cols.length);
 for(const x of cols) console.log("  ",x.handle.padEnd(34), (x.productsCount?x.productsCount.count:0), x.image?"IMG":"no-img", "|", x.title);
 fs.writeFileSync("stores/tz10ag-fj/data/home-1to1/our-collections.json",JSON.stringify(cols,null,1));
})();
