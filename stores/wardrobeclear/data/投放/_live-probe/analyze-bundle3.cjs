
const fs=require("node:fs");
const b=fs.readFileSync("stores/wardrobeclear/data/投放/_live-probe/wpm-bundle-real.js","utf8");
const idx=b.indexOf("/sandbox");
console.log("first /sandbox idx="+idx);
console.log(b.slice(Math.max(0,idx-1400), idx+900).replace(/\s+/g," "));
// find Sn definition
for(const re of [/function Sn\([^)]*\)\{[^}]{0,300}\}/g, /[,;]Sn=function[^;]{0,300}/g, /[,;]Sn=[^,;]{1,200}/g]){
  const ms=[...b.matchAll(re)]; console.log("\n"+re+" => "+ms.length); ms.slice(0,3).forEach(m=>console.log("  "+m[0].slice(0,320)));
}
