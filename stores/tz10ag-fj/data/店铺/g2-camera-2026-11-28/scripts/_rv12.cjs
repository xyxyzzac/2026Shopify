const fs=require("fs");
const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const t=fs.readFileSync(dir+"chunk-comment-list.js","utf8");
["/comment/query/list","/comment/query/summary","baseURL","apiPrefix","request(","axios","fetch("].forEach(k=>{
  const i=t.indexOf(k);
  console.log("=== "+k+" idx="+i);
  if(i>=0) console.log(t.slice(Math.max(0,i-260), i+200).replace(/\n/g," "));
});
console.log("=== hosts ===");
console.log([...new Set([...t.matchAll(/https?:\/\/[a-z0-9.\-]+/gi)].map(m=>m[0]))].join("\n"));
