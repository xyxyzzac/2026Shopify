const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:q,variables:v})});
 return r.json();
}
(async()=>{
const q=`query{theme(id:"gid://shopify/OnlineStoreTheme/189062381656"){files(filenames:["assets/theme.css"],first:1){nodes{filename body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`;
const j=await gql(q);
const f=j.data.theme.files.nodes[0];
console.log("typename", f.body.__typename);
let c="";
if(f.body.content) c=f.body.content;
else { const r=await fetch(f.body.url); c=await r.text(); }
fs.writeFileSync("stores/tz10ag-fj/data/theme.css", c);
console.log("len", c.length, "line-through", (c.match(/line-through/g)||[]).length);
const idx=[]; let i=0; while((i=c.indexOf("line-through",i))>=0){ idx.push(i); i+=11; }
for(const p of idx.slice(0,8)) console.log("...", c.slice(Math.max(0,p-200),p+60).replace(/\s+/g," "));
})();
