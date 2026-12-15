const fs=require("fs");const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const t=fs.readFileSync(dir+"chunk-comment-list.js","utf8");
const i=t.indexOf("Ay:");
console.log("Ay def ctx:",i);
if(i>=0)console.log(t.slice(i-300,i+500).replace(/\s+/g," "));
const j=t.indexOf("create({");
console.log("\ncreate({ idx",j);
if(j>=0)console.log(t.slice(j,j+400).replace(/\s+/g," "));
const s=fs.readFileSync(dir+"source.html","utf8");
const k=s.indexOf("api");
console.log("\n--- source html api-ish ---");
[...new Set([...s.matchAll(/["'](https?:\/\/[^"']*api[^"']*)["']/gi)].map(m=>m[1]))].slice(0,20).forEach(x=>console.log(x));
["apiHost","apiUrl","baseUrl","shopId","storeId"].forEach(kk=>{
 const ix=s.indexOf(kk); if(ix>=0) console.log(kk,"=>",s.slice(ix,ix+160).replace(/\s+/g," "));
});
