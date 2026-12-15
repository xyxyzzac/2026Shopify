const fs=require("fs");
let h=fs.readFileSync("stores/tz10ag-fj/data/home-1to1/bdzuml-html.txt","utf8");
h=h.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ");
const txt=h.replace(/<[^>]+>/g,"\n").replace(/&amp;/g,"&").replace(/&nbsp;/g," ").split(/\n+/).map(s=>s.trim()).filter(Boolean);
const uniq=[]; for(const s of txt){ if(!uniq.length||uniq[uniq.length-1]!==s) uniq.push(s); }
console.log("text nodes",uniq.length);
console.log(uniq.slice(0,120).join(" | "));
