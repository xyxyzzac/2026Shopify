const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/home-1to1/bdzuml-html.txt","utf8");
const re=/featured-collection-list__collection/g; let m; const pos=[];
while((m=re.exec(h))) pos.push(m.index);
console.log("hits",pos.length, pos.slice(0,20).join(","));
for(const p of pos.slice(0,4)){ console.log("\n@@"+p+"\n"+h.slice(p-300,p+500).replace(/\s+/g," ")); }
