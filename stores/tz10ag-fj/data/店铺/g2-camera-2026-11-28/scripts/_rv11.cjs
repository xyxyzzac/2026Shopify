const fs=require("fs");
const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const base="https://front.myshopline.com/cdn/v1/plugin/isv/smartly-comment-product-20261119110835-6fc1759357/esm/";
(async()=>{
 const name="plugin-product-comment-comment-list.chunk.js";
 const r=await fetch(base+name,{headers:{"User-Agent":"Mozilla/5.0","Referer":"https://buvoraq.com/"}});
 const t=await r.text();
 console.log(name,r.status,t.length);
 fs.writeFileSync(dir+"chunk-comment-list.js",t);
 const paths=[...new Set([...t.matchAll(/["'`](\/[a-zA-Z0-9_\-\/{}.:$]{5,80})["'`]/g)].map(m=>m[1]).filter(p=>/comment|review|list|page|detail|api|star/i.test(p)))];
 console.log("paths",paths.length);paths.slice(0,60).forEach(p=>console.log(p));
 console.log("--- fetch/api refs ---");
 [...new Set([...t.matchAll(/["'`]([^"'`]*(?:api|Ajax|ajax)[^"'`]*)["'`]/g)].map(m=>m[1]))].slice(0,40).forEach(s=>console.log(s));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
