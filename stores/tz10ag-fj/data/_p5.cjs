const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/home-1to1/bdzuml-html.txt","utf8");
const re=/collection-list/g; let m, n=0;
while((m=re.exec(h)) && n<12){ console.log("@"+m.index+"  ..."+h.slice(Math.max(0,m.index-160), m.index+160).replace(/\s+/g," ")+"...\n"); n++; }
console.log("=== category contexts ===");
const re2=/category/gi; let k=0; const pos=[];
while((m=re2.exec(h)) && k<8){ console.log("@"+m.index+"  ..."+h.slice(Math.max(0,m.index-120), m.index+120).replace(/\s+/g," ")+"...\n"); k++; }
