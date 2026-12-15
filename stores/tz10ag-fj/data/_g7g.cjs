const fs=require("fs"),crypto=require("crypto");
const sha=s=>crypto.createHash("sha256").update(s,"utf8").digest("hex");
const dir="stores/tz10ag-fj/data/refund-30d/";
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const API="https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json";
const gql=async(q,v)=>{const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error(JSON.stringify(j.errors).slice(0,500));return j.data;};
const c=(s,n)=>s.split(n).length-1;
(async()=>{
 // 1. 取政策页 body 作为法定源 + 页面当前状态
 const d0=await gql(`{ shop{shopPolicies{type id body}} pages(first:5,query:"handle:return-policy"){nodes{id handle title body isPublished updatedAt}} }`);
 const rp=d0.shop.shopPolicies.find(p=>p.type==="REFUND_POLICY"), pg0=d0.pages.nodes[0];
 fs.writeFileSync(dir+"before-page-v2.html",pg0.body);
 console.log("BEFORE page",pg0.body.length,"title:",pg0.title,"published:",pg0.isPublished);

 // 2. 自指链接检查
 const selfHits=(rp.body.match(/return-policy|refund-policy/g)||[]).length;
 console.log("policy body self-link hits:",selfHits);

 // 3. 整段替换
 const p2=await gql(`mutation($id:ID!,$page:PageUpdateInput!){pageUpdate(id:$id,page:$page){page{id handle title} userErrors{field message}}}`,{id:pg0.id,page:{body:rp.body}});
 console.log("PAGE",JSON.stringify(p2.pageUpdate));

 // 4. 回读
 const d1=await gql(`{ shop{shopPolicies{type body}} pages(first:5,query:"handle:return-policy"){nodes{id handle title body isPublished updatedAt}} }`);
 const rp1=d1.shop.shopPolicies.find(p=>p.type==="REFUND_POLICY"), pg1=d1.pages.nodes[0];
 const out={policyChars:rp1.body.length,pageChars:pg1.body.length,
  policySha:sha(rp1.body),pageSha:sha(pg1.body),equal:rp1.body===pg1.body,
  title:pg1.title,handle:pg1.handle,isPublished:pg1.isPublished,updatedAt:pg1.updatedAt,
  counts:{thirty:c(pg1.body,"30 calendar days"),fourteenCal:c(pg1.body,"14 calendar days"),voluntary:c(pg1.body,"voluntary"),
    ten:c(pg1.body,"10 business days"),fs:c(pg1.body,"5\u20137 business days"),tf:c(pg1.body,"3\u20135 business days")}};
 console.log(JSON.stringify(out,null,1));
 fs.writeFileSync(dir+"page-equals-policy.json",JSON.stringify(out,null,1));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
