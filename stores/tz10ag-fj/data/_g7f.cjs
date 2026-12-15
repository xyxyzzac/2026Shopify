const fs=require("fs"),crypto=require("crypto");
const sha=s=>crypto.createHash("sha256").update(s,"utf8").digest("hex");
const dir="stores/tz10ag-fj/data/refund-30d/";
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q})});const j=await r.json();if(j.errors)throw new Error(JSON.stringify(j.errors).slice(0,400));return j.data;};
(async()=>{
 const d=await gql(`{ shop{shopPolicies{type id body}} pages(first:5,query:"handle:return-policy"){nodes{id handle body updatedAt}} }`);
 const rp=d.shop.shopPolicies.find(p=>p.type==="REFUND_POLICY"), pg=d.pages.nodes[0];
 const OPEN='<div class="op-page">';
 const i=pg.body.indexOf(OPEN);
 const inner=pg.body.slice(i+OPEN.length, pg.body.lastIndexOf("</div>")).trim();
 const canonical=fs.readFileSync(dir+"canonical.html","utf8").trim();
 const out={policyChars:rp.body.length,pageChars:pg.body.length,canonicalChars:canonical.length,
  policySha:sha(rp.body),pageInnerSha:sha(inner),canonicalSha:sha(canonical),
  equal:sha(rp.body)===sha(inner)&&sha(inner)===sha(canonical),pageUpdatedAt:pg.updatedAt};
 console.log(JSON.stringify(out,null,1));
 fs.writeFileSync(dir+"sha-compare.json",JSON.stringify(out,null,1));
 const url=(u)=>fetch("https://r.jina.ai/"+u,{headers:{"X-No-Cache":"true"}}).then(r=>r.text());
 const p=await url("https://glomyx.com/policies/refund-policy?cb="+Date.now());
 fs.writeFileSync(dir+"live-policy.txt",p);
 const q=await url("https://glomyx.com/pages/return-policy?cb="+Date.now());
 fs.writeFileSync(dir+"live-page.txt",q);
 const f=(t)=>({thirty:(t.match(/30 calendar days/g)||[]).length,fourteenSec:t.includes("Your 14-day right of withdrawal"),notLimit:t.includes("does not replace, extend or limit"),ten:(t.match(/10 business days/g)||[]).length,fs:(t.match(/5\u20137 business days/g)||[]).length,tf:(t.match(/3\u20135 business days/g)||[]).length,chars:t.length});
 console.log("LIVE POLICY",JSON.stringify(f(p)));
 console.log("LIVE PAGE  ",JSON.stringify(f(q)));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
