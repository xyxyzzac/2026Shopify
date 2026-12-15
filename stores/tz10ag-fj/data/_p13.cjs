const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)console.log("GQLERR",JSON.stringify(j.errors).slice(0,300));return j;};
(async()=>{
 let all=[],after=null;
 while(true){
  const p=await gql(`query($after:String){products(first:60,after:$after,sortKey:TITLE){pageInfo{hasNextPage endCursor} nodes{handle title status productType totalInventory images(first:1){nodes{url}}}}}`,{after});
  const d=p.data.products; all=all.concat(d.nodes.map(x=>({handle:x.handle,title:x.title,status:x.status,type:x.productType,inv:x.totalInventory,img:x.images.nodes[0]?.url||null})));
  if(!d.pageInfo.hasNextPage) break; after=d.pageInfo.endCursor;
 }
 fs.writeFileSync("stores/tz10ag-fj/data/home-1to1/our-products.json",JSON.stringify(all,null,1));
 console.log("total",all.length,"active",all.filter(x=>x.status==="ACTIVE").length);
 const kw=["curtain","pixel","car","tree","projector","balcony","animated"];
 for(const k of kw){ const hit=all.filter(x=>x.title.toLowerCase().includes(k)||x.handle.includes(k)); console.log("\nKW",k,hit.length); hit.slice(0,8).forEach(x=>console.log("   ",x.status,"|",x.handle,"|",x.title.slice(0,60),"| img",x.img?"y":"n")); }
})();
