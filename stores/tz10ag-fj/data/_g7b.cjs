const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQL "+JSON.stringify(j.errors).slice(0,600));return j.data;};
const crypto=require("crypto");
const sha=s=>crypto.createHash("sha256").update(s,"utf8").digest("hex");
(async()=>{
 const d=await gql(`{ shop { shopPolicies { id title body url type } } pages(first:20, query:"handle:return-policy") { nodes { id handle title body updatedAt } } }`);
 const rp=d.shop.shopPolicies.find(p=>p.type==="REFUND_POLICY");
 const pg=d.pages.nodes[0];
 fs.mkdirSync("stores/tz10ag-fj/data/refund-30d",{recursive:true});
 fs.writeFileSync("stores/tz10ag-fj/data/refund-30d/before-policy.html",rp.body);
 fs.writeFileSync("stores/tz10ag-fj/data/refund-30d/before-page.html",pg.body);
 const info={policyId:rp.id,policyUrl:rp.url,policyChars:rp.body.length,policySha:sha(rp.body),
   pageId:pg.id,pageHandle:pg.handle,pageChars:pg.body.length,pageSha:sha(pg.body),pageUpdatedAt:pg.updatedAt,
   equal:rp.body===pg.body};
 console.log(JSON.stringify(info,null,1));
 fs.writeFileSync("stores/tz10ag-fj/data/refund-30d/before-info.json",JSON.stringify(info,null,1));
 const heads=[...rp.body.matchAll(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/g)].map(m=>"H"+m[1]+" "+m[2].replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim());
 console.log("---- POLICY HEADINGS ----"); heads.forEach((h,i)=>console.log(i,h));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
