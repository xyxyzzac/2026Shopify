const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{})});const j=await r.json();if(j.errors)throw new Error("GQLERR "+JSON.stringify(j.errors).slice(0,400));return j.data;};
(async()=>{
 // 1) 线上 brightmas 描述
 const d=await gql(`query{product(id:"gid://shopify/Product/15521516421208"){title templateSuffix descriptionHtml updatedAt}}`);
 const h=d.product.descriptionHtml||"";
 fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-desc-live-2026-11-28-0436.html",h);
 console.log("brightmas chars",h.length,"suffix",d.product.templateSuffix,"updatedAt",d.product.updatedAt);
 [["100s of Designs","100s of Designs"],["More than basic lights","More than basic lights"],["Hundreds of individually controlled LEDs","Hundreds of individually controlled LEDs"],
  ["旧-100 多个设计","100+ designs"],["旧-basic lights?","basic string lights"],["旧-hundreds of micro","hundreds of micro"]].forEach(([k,s])=>{
   const n=h.split(s).length-1; console.log("  ",k,"->",n);
 });
 // 2) 相机源页结构
 const src=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/src-md.txt","utf8").split(/\r?\n/);
 console.log("\n=== 源页 markdown 里的标题行（# / 粗体段） ===");
 src.forEach((l,i)=>{ const t=l.trim(); if(/^#{1,4} /.test(t)||/^\*\*[^*]{3,60}\*\*$/.test(t)) console.log((i+1)+": "+t.slice(0,110)); });
 console.log("\n=== 源页图片行 ===");
 src.forEach((l,i)=>{ if(/!\[/.test(l)) console.log((i+1)+": "+l.slice(0,140)); });
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
