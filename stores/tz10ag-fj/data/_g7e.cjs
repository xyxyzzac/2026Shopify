const fs=require("fs");const crypto=require("crypto");
const dir="stores/tz10ag-fj/data/refund-30d/";
let body=fs.readFileSync(dir+"canonical.html","utf8");
body=body.replace("and it is longer than the statutory minimum described in section 3 below.","and it is longer than the statutory minimum described in section 3 below. Within these 30 calendar days you may return an item for a refund or an exchange.");
fs.writeFileSync(dir+"canonical.html",body);

const page0=fs.readFileSync(dir+"before-page.html","utf8");
const styleEnd=page0.indexOf("</style>")+8;
const style=page0.slice(0,styleEnd);
const pageBody=style+"\n<div class=\"op-page\">\n"+body+"\n</div>";
fs.writeFileSync(dir+"page-after.html",pageBody);

const sha=s=>crypto.createHash("sha256").update(s,"utf8").digest("hex");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const API="https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json";
const gql=async(q,v)=>{const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQL "+JSON.stringify(j.errors).slice(0,600));return j.data;};

(async()=>{
 const c=(s,n)=>s.split(n).length-1;
 console.log("local:",JSON.stringify({chars:body.length,thirtyCal:c(body,"30 calendar days"),fourteenCal:c(body,"14 calendar days"),ten:c(body,"10 business days"),fs:c(body,"5\u20137 business days"),tf:c(body,"3\u20135 business days"),pageChars:pageBody.length}));

 const p1=await gql(`mutation($p:ShopPolicyInput!){shopPolicyUpdate(shopPolicy:$p){shopPolicy{id title} userErrors{field message}}}`,{p:{type:"REFUND_POLICY",body}});
 console.log("POLICY",JSON.stringify(p1.shopPolicyUpdate));

 const p2=await gql(`mutation($id:ID!,$page:PageUpdateInput!){pageUpdate(id:$id,page:$page){page{id handle} userErrors{field message}}}`,{id:"gid://shopify/Page/167995441240",page:{body:pageBody}});
 console.log("PAGE",JSON.stringify(p2.pageUpdate));

 const rb=await gql(`{ shop{shopPolicies{type id body}} pages(first:5,query:"handle:return-policy"){nodes{id handle body updatedAt}} }`);
 const rp=rb.shop.shopPolicies.find(p=>p.type==="REFUND_POLICY"), pg=rb.pages.nodes[0];
 const inner=pg.body.slice(pg.body.indexOf("<div class=\"op-page\">")+19).replace(/<\/div>\s*$/,"");
 const out={policyChars:rp.body.length,pageChars:pg.body.length,
   policyEqualsCanonical:rp.body===body, innerEqualsCanonical:inner.trim()===body.trim(),
   policySha:sha(rp.body),innerSha:sha(inner.trim()),canonicalSha:sha(body),
   pageUpdatedAt:pg.updatedAt,htmlInnerLine:inner.trim().slice(0,60)};
 console.log(JSON.stringify(out,null,1));
 fs.writeFileSync(dir+"after-readback.json",JSON.stringify(out,null,1));
 const txt=rp.body.replace(/<\/(p|li|h[1-6])>/g,"\n").replace(/<[^>]+>/g,"");
 fs.writeFileSync(dir+"after-policy.txt",txt);
 const flags={thirty:txt.includes("30 calendar days"),fourteenSec:txt.includes("Your 14-day right of withdrawal"),notLimit:txt.includes("does not replace, extend or limit"),ten:txt.includes("10 business days"),fs:txt.includes("5\u20137 business days"),tf:txt.includes("3\u20135 business days")};
 console.log("TEXTFLAGS",JSON.stringify(flags));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
