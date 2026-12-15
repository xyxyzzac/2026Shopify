const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQL "+JSON.stringify(j.errors).slice(0,600));return j.data;};
(async()=>{
 const d=await gql(`{ shop { refundPolicy { id title body url } } pages(first:20, query:"handle:return-policy") { nodes { id handle title body updatedAt } } }`);
 const rp=d.shop.refundPolicy, pg=d.pages.nodes[0];
 fs.mkdirSync("stores/tz10ag-fj/data/refund-30d",{recursive:true});
 fs.writeFileSync("stores/tz10ag-fj/data/refund-30d/before-policy.html",rp.body);
 fs.writeFileSync("stores/tz10ag-fj/data/refund-30d/before-page.html",pg.body);
 const info={policyId:rp.id,policyTitle:rp.title,policyUrl:rp.url,policyChars:rp.body.length,
   pageId:pg.id,pageHandle:pg.handle,pageTitle:pg.title,pageChars:pg.body.length,pageUpdatedAt:pg.updatedAt,
   equal:rp.body===pg.body};
 console.log(JSON.stringify(info,null,1));
 const head=rp.body.slice(0,1800);
 console.log("---- POLICY HEAD ----\n"+head);
 const secs=[...rp.body.matchAll(/<h([23])[^>]*>([\s\S]{0,120}?)<\/h\1>/g)].map(m=>"H"+m[1]+" "+m[2].replace(/<[^>]+>/g,"").trim());
 console.log("---- SECTIONS ----\n"+secs.join("\n"));
 fs.writeFileSync("stores/tz10ag-fj/data/refund-30d/before-info.json",JSON.stringify(info,null,1));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
