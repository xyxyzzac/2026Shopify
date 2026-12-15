const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-desc-current-0510.html","utf8").length?fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-desc-current-0510.html","utf8"):"";
// 取含 fb-clear 的片段
const i=h.indexOf("fb-clear");
console.log("firstIdx",i);
const start=Math.max(0,i-900), end=Math.min(h.length,i+2600);
console.log(h.slice(start,end));
