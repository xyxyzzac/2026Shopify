const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/live-brightmas-v5.html","utf8");
const i=h.indexOf("gmx-price");
console.log("idx",i,"len",h.length);
console.log("--- context ---");
console.log(h.slice(Math.max(0,i-900), i+900));
console.log("--- inline line-through occurrences ---");
const re=/style="[^"]*line-through[^"]*"/g; let m,n=0;
while((m=re.exec(h))&&n<10){ console.log(">>", m[0].slice(0,120), "@", m.index); n++; }
console.log("count", n);
