const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)console.log("GQLERR",JSON.stringify(j.errors).slice(0,300));return j;};
(async()=>{
 const f=await gql(`query{theme(id:"gid://shopify/OnlineStoreTheme/189062381656"){files(filenames:["templates/index.json"],first:1){nodes{body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`);
 const b=f.data.theme.files.nodes[0].body;
 let raw=b.content||await (await fetch(b.url)).text();
 raw=raw.replace(/^\/\*[\s\S]*?\*\/\s*/,"");
 const j=JSON.parse(raw);
 const s=j.sections["collections_list_6fMjgT"];
 console.log("block_order",JSON.stringify(s.block_order));
 for(const [id,bl] of Object.entries(s.blocks||{})){
   console.log("BLK",id,"type="+bl.type,JSON.stringify(bl.settings).slice(0,400));
 }
 console.log("section settings",JSON.stringify(s.settings).slice(0,900));
 // products
 const p=await gql(`query{products(first:80,sortKey:TITLE){nodes{handle title status productType imageCount totalInventory}}}`);
 const ps=p.data.products.nodes;
 console.log("products",ps.length);
 for(const x of ps) console.log("  ",x.status, "|", x.handle.padEnd(52), "|", x.title.slice(0,60), "| imgs", x.imageCount, "| type:", x.productType||"-");
 fs.writeFileSync("stores/tz10ag-fj/data/home-1to1/our-products.json",JSON.stringify(ps,null,1));
})();
