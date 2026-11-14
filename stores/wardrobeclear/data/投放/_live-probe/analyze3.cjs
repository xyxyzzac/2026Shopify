
const fs=require("node:fs");
const html=fs.readFileSync("stores/wardrobeclear/data/投放/_live-probe/home-full.html","utf8");
const end=html.indexOf("wpmLoader({shopId");
const start=html.lastIndexOf("<script", end);
const code=html.slice(start, end);
fs.writeFileSync("stores/wardrobeclear/data/投放/_live-probe/wpm-loader.js", code);
console.log("loader bytes="+code.length);
for (const kw of ["sandbox","src=","createElement(\"script\")","extensionsBaseUrl","bundle_target","/cdn/","pixel/","script",".js"]) {
  let idxs=[]; let j=code.indexOf(kw);
  while(j!==-1 && idxs.length<6){idxs.push(j); j=code.indexOf(kw,j+1);}
  console.log("\n=== "+kw+" ("+idxs.length+"+) ===");
  idxs.forEach(j=>console.log("  ..."+code.slice(Math.max(0,j-160),j+260).replace(/\s+/g," ")));
}
