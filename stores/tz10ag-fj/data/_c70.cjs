const fs=require("fs");
const p="stores/tz10ag-fj/报告/店铺/2026-11-28-两品1比1对照表.md";
const lines=fs.readFileSync(p,"utf8").split("\n");
console.log("total",lines.length);
lines.forEach((l,i)=>{ if(/^#{1,4}\s/.test(l)) console.log((i+1)+": "+l); });
