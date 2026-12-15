const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-desc-current-0510.html","utf8");
const i=h.indexOf('class="fb-clear"');
const j=h.indexOf("Limited Quantity");
console.log("fb-clear idx",i,"LimitedQuantity idx",j);
console.log("---- HTML 片段 ----");
console.log(h.slice(i-40, j+1400));
