const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/home-1to1/bdzuml-html.txt","utf8");
console.log("len",h.length);
const re=/href="(\/collections\/[^"?#]*)[^"]*"/g; let m; const seen=new Map();
while((m=re.exec(h))){ const c=m[1]; if(!seen.has(c)) seen.set(c,[]); seen.get(c).push(m.index); }
console.log("collection links",seen.size);
for(const [c,arr] of seen) console.log("  ",c,"x"+arr.length);
// section ids
const sre=/<section[^>]*id="([^"]+)"[^>]*class="([^"]*)"/g; let n=0;
while((m=sre.exec(h))&&n<40){ console.log("SECTION", m[1], "|", m[2].slice(0,90)); n++; }
