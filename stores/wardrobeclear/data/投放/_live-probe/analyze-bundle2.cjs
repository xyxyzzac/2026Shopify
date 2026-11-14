
const fs=require("node:fs");
const b=fs.readFileSync("stores/wardrobeclear/data/投放/_live-probe/wpm-bundle-real.js","utf8");
function show(re,label){
  const ms=[...b.matchAll(re)];
  console.log("\n=== "+label+" ("+ms.length+") ===");
  ms.slice(0,4).forEach(m=>console.log("  "+m[0].slice(0,300)));
}
show(/Fn=["'][^"']{0,20}["']/g,"Fn=");
show(/[,;]Fn=[^,;]{1,40}/g,"Fn= loose");
show(/Hn=["'][^"']{0,5}["']/g,"Hn=");
show(/[,;]Hn=[^,;]{1,30}/g,"Hn= loose");
show(/Lc=\{[^}]{0,120}\}/g,"Lc");
show(/Sn=\(?[^)]{0,80}/g,"Sn");
// full strict worker creation snippet
const i=b.indexOf("web-pixel-");
console.log("\nctx around worker url: "+b.slice(Math.max(0,i-900), i+500).replace(/\s+/g," "));
