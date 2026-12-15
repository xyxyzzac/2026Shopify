const fs=require("fs");
const t=fs.readFileSync("stores/tz10ag-fj/data/demo-bdzuml-page.md","utf8");
console.log("len",t.length);
const i=t.search(/Limited Quantity|WAREHOUSE CLEARANCE|Warehouse Clearance/i);
console.log("idx",i);
console.log(t.slice(Math.max(0,i-1500),i+900));
