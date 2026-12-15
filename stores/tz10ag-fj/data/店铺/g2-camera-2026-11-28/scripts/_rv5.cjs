const fs=require("fs");
const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const s=fs.readFileSync(dir+"source.html","utf8");
const u=[...new Set([...s.matchAll(/\/cdn\/shop\/prod\/app-extension\/[^"'\s)]+/g)].map(m=>m[0]))];
console.log("app-ext assets",u.length);
u.slice(0,40).forEach(x=>console.log(x));
fs.writeFileSync(dir+"app-extension-urls.txt",u.join("\n"));
