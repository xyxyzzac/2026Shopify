const fs=require("fs");
const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const j=fs.readFileSync(dir+"plugin-comment.js","utf8");
const i=j.indexOf('n.u=');
console.log("n.u region:\n"+j.slice(i,i+1200));
