const fs=require("fs");
const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
(async()=>{
 const u="https://buvoraq.com/cf-edge-static/e9a920986825582d3c1cb42e4877092f/esm/plugin-product-comment.esm.js";
 const r=await fetch(u,{headers:{"User-Agent":"Mozilla/5.0"}});
 const t=await r.text();
 console.log("status",r.status,"chars",t.length);
 fs.writeFileSync(dir+"plugin-comment.js",t);
 const paths=[...new Set([...t.matchAll(/["'`](\/[a-z0-9_\-\/]{4,60})["'`]/gi)].map(m=>m[1]).filter(p=>/comment|review|list|page|detail/i.test(p)))];
 console.log("candidate paths",paths.length);paths.slice(0,60).forEach(p=>console.log(p));
 const apis=[...new Set([...t.matchAll(/\/api\/[a-z0-9_\-\/]+/gi)].map(m=>m[0]))];
 console.log("\n/api/ paths:");apis.slice(0,40).forEach(p=>console.log(p));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
