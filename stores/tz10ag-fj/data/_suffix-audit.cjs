const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const q=`query{ products(first:250){nodes{id handle templateSuffix status}} }`;
(async()=>{
const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:q})});
const j=await r.json(); if(j.errors){console.error(JSON.stringify(j.errors));process.exit(1);}
const ns=j.data.products.nodes;
const with1to1=ns.filter(p=>p.templateSuffix==="1to1");
const sample=ns.filter(p=>p.templateSuffix!=="1to1").slice(0,5);
const out={total:ns.length, onesuffix:with1to1.map(p=>({handle:p.handle,suffix:p.templateSuffix,status:p.status})), othersample:sample.map(p=>({handle:p.handle,suffix:p.templateSuffix,status:p.status})), othersWithSuffix:ns.filter(p=>p.templateSuffix&&p.templateSuffix!=="1to1").length};
fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/template-suffix-audit.json",JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1));
})();
