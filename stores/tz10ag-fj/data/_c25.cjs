const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQLERR "+JSON.stringify(j.errors).slice(0,500));return j.data;};
const listAll=async(id)=>{let out=[],c=null;for(let i=0;i<8;i++){const t=await gql(`query($id:ID!,$c:String){theme(id:$id){files(first:250,after:$c){pageInfo{hasNextPage endCursor} nodes{filename size}}}}`,{id:"gid://shopify/OnlineStoreTheme/"+id,c});out=out.concat(t.theme.files.nodes);if(!t.theme.files.pageInfo.hasNextPage)break;c=t.theme.files.pageInfo.endCursor;}return out;};
(async()=>{
 const a=await listAll("189067198552"), b=await listAll("189062381656");
 console.log("copy files",a.length,"| MAIN files",b.length);
 for(const n of ["templates/product.1to1-cam.json","templates/product.1to1.json","sections/main-product.liquid","layout/theme.liquid","config/settings_schema.json","config/settings_data.json"]){
  const x=a.find(f=>f.filename===n);
  console.log("  ",n,x?x.size+"B":"MISSING");
 }
 const aSet=new Set(a.map(x=>x.filename)), bSet=new Set(b.map(x=>x.filename));
 console.log("only in MAIN:",[...bSet].filter(x=>!aSet.has(x)).slice(0,20));
 console.log("only in copy:",[...aSet].filter(x=>!bSet.has(x)).slice(0,20));
 fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/theme-files-copy.json",JSON.stringify({count:a.length,files:a.map(x=>x.filename)},null,1));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
