const fs=require("fs");
const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const s=fs.readFileSync(dir+"source.html","utf8");
const u=[...new Set([...s.matchAll(/https?:\/\/[^"'\s)]+\.js[^"'\s)]*/g)].map(m=>m[0]))];
console.log("all js urls",u.length);u.forEach(x=>console.log(x));
const hosts=[...new Set([...s.matchAll(/https?:\/\/([a-z0-9.\-]+)/gi)].map(m=>m[1]))];
console.log("\nhosts:",hosts.join(", "));
