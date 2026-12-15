const fs=require("fs");
const d=fs.readFileSync("stores/tz10ag-fj/data/brightmas-description.html","utf8");
const txt=d.replace(/<script[\s\S]*?<\/script>/gi,"").replace(/<style[\s\S]*?<\/style>/gi,"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
console.log("TEXTLEN",txt.length);
console.log(txt.slice(0,1200));
console.log("---TAIL---");
console.log(txt.slice(-800));
console.log("---IMG SRCS---");
for(const m of d.matchAll(/<img[^>]+src="([^"]+)"/g)) console.log(m[1].slice(0,120));
