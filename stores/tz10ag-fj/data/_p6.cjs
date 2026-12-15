const fs=require("fs");
const h=fs.readFileSync("stores/tz10ag-fj/data/home-1to1/bdzuml-html.txt","utf8");
// find section tags with ids
const re=/<(section|div)[^>]*\bid="([^"]*shopify-section[^"]*|[^"]*__[^"]*)"[^>]*>/g; let m; const out=[];
while((m=re.exec(h))){ out.push({tag:m[1], id:m[2], idx:m.index}); if(out.length>60) break; }
console.log(out.map(o=>o.tag+"#"+o.id).join("\n"));
