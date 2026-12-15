const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQLERR "+JSON.stringify(j.errors).slice(0,500));return j.data;};
(async()=>{
 for(const id of ["189067198552","189062381656"]){
  const t=await gql(`query($id:ID!){theme(id:$id){id name role updatedAt files(first:250){nodes{filename size}}}}`,{id:"gid://shopify/OnlineStoreTheme/"+id});
  const f=t.theme.files.nodes;
  console.log(id,t.theme.name,t.theme.role,"files:",f.length,"| updatedAt",t.theme.updatedAt);
  const need=["layout/theme.liquid","config/settings_schema.json","templates/product.1to1-cam.json","templates/product.1to1.json","sections/desc-fullwidth.liquid","sections/main-product.liquid"];
  need.forEach(n=>console.log("   ",n,f.some(x=>x.filename===n)?"OK "+(f.find(x=>x.filename===n).size+"B"):"MISSING"));
 }
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
