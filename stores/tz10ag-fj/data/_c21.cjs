const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQLERR "+JSON.stringify(j.errors).slice(0,600));return j.data;};
(async()=>{
 let all=[],cursor=null;
 for(let i=0;i<4;i++){
  const q=await gql(`query($c:String){products(first:100,after:$c){pageInfo{hasNextPage endCursor} nodes{handle templateSuffix status}}}`);
  all=all.concat(q.products.nodes);
  if(!q.products.pageInfo.hasNextPage)break;
  cursor=q.products.pageInfo.endCursor;
 }
 const bySuffix={};
 all.forEach(p=>{const k=String(p.templateSuffix); bySuffix[k]=(bySuffix[k]||0)+1;});
 console.log("TOTAL",all.length,"BY SUFFIX",JSON.stringify(bySuffix));
 console.log("1to1-cam:",all.filter(p=>p.templateSuffix==="1to1-cam").map(p=>p.handle));
 console.log("1to1:",all.filter(p=>p.templateSuffix==="1to1").map(p=>p.handle));
 fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/suffix-census.json",JSON.stringify({total:all.length,bySuffix,owners:all.filter(p=>p.templateSuffix).map(p=>[p.handle,p.templateSuffix])},null,1));
})();
