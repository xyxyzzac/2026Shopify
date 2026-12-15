const fs=require("fs");
const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const j=fs.readFileSync(dir+"plugin-comment.js","utf8");
const i=j.indexOf("smartly-comment-product");
console.log("ctx:\n"+j.slice(Math.max(0,i-600),i+600));
console.log("\n--- all front.myshopline refs ---");
console.log([...new Set([...j.matchAll(/https:\/\/front\.myshopline\.com[^"'\s)]*/g)].map(m=>m[0]))].join("\n"));
