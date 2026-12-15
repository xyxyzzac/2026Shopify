const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:q,variables:v})});
 return r.json();
}
const M=`mutation($id:ID!,$name:String!){themeUpdate(id:$id,input:{name:$name}){theme{id name role} userErrors{field message}}}`;
(async()=>{
const NN="回滚版-pdp-1to1-2026-11-28";
const res=await gql(M,{id:"gid://shopify/OnlineStoreTheme/189061365848",name:NN});
console.log(JSON.stringify(res.data||res,null,1));
const after=await gql(`query{themes(first:50){nodes{id name role}}}`);
const found=after.data.themes.nodes.filter(t=>/189061365848|189062381656/.test(t.id));
for(const t of found) console.log(t.id.split("/").pop(), t.role, JSON.stringify(t.name), "len="+t.name.length);
fs.writeFileSync("stores/tz10ag-fj/data/theme-rollback-rename.json",JSON.stringify({result:res.data||res,themes:after.data.themes.nodes},null,1));
})();
