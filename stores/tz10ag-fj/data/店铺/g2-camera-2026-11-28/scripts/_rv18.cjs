const fs=require("fs");const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const t=fs.readFileSync(dir+"chunk-comment-list.js","utf8");
let i=-1;while((i=t.indexOf("sonarx",i+1))>=0){console.log("--- idx",i);console.log(t.slice(Math.max(0,i-700),i+300).replace(/\s+/g," "));}
