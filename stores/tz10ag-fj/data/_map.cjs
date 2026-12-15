const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const up=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/assets/files-upload.json","utf8"));
 const ids=up.map(x=>x.id);
 const q=await gql(`query($ids:[ID!]!){nodes(ids:$ids){id ... on MediaImage{fileStatus image{url width height}}}}`,{ids});
 const map={};
 up.forEach((x,i)=>{ const n=q.data.nodes.find(y=>y.id===x.id); map[x.file]={cdn:n.image.url,w:n.image.width,h:n.image.height}; });
 fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/assets/files-upload-map.json",JSON.stringify(map,null,1));
 console.log("map",JSON.stringify(map,null,1));
})();
