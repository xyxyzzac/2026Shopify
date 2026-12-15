const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:q,variables:v})});
 return r.json();
}
(async()=>{
const q=`query{theme(id:"gid://shopify/OnlineStoreTheme/189062381656"){files(filenames:["assets/theme.css","assets/base.css"],first:2){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
const j=await gql(q);
for(const f of j.data.theme.files.nodes){
  fs.writeFileSync("stores/tz10ag-fj/data/"+f.filename.replace(/\//g,"__"), f.body.content);
  const c=f.body.content;
  const hits=[];
  let i=0;
  while((i=c.indexOf("line-through",i))>=0){ hits.push(i); i+=12; }
  console.log("==",f.filename,"len",c.length,"line-through hits",hits.length);
  for(const h of hits.slice(0,6)) console.log("   ...", c.slice(Math.max(0,h-220),h+80).replace(/\s+/g," ").slice(-260));
}
})();
