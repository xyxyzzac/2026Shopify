
const fs=require("node:fs");
const b=fs.readFileSync("stores/wardrobeclear/data/投放/_live-probe/wpm-bundle-real.js","utf8");
for(const kw of ["Wpm","=Object.freeze({Dom","pixelPath","Lc="]){
  let j=b.indexOf(kw), k=0;
  console.log("\n=== "+kw+" ===");
  while(j!==-1 && k<3){ console.log("   ..."+b.slice(Math.max(0,j-260),j+260).replace(/\s+/g," ")); j=b.indexOf(kw,j+1); k++; }
}
// Fn occurrences context
let j=b.indexOf('Fn="7c8e'); console.log("\nFn def idx="+j+" ctx: "+b.slice(Math.max(0,j-400),j+200).replace(/\s+/g," "));
