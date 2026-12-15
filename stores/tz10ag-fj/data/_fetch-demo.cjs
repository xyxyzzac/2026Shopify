const fs=require("fs");
(async()=>{
const u="https://r.jina.ai/https://bdzuml.com/products/brightmas-smart-balcony-lights";
const r=await fetch(u,{headers:{"User-Agent":"Mozilla/5.0"}});
const t=await r.text();
fs.writeFileSync("stores/tz10ag-fj/data/demo-bdzuml-page.md",t,"utf8");
console.log("status",r.status,"len",t.length);
})();
