
const fs = require("node:fs");
const html = fs.readFileSync("stores/wardrobeclear/data/投放/_live-probe/home-full.html","utf8");
const i = html.indexOf("wpmLoader({shopId");
const loaderStart = html.lastIndexOf("<script", i);
console.log("loader config idx=" + i + " scriptstart=" + loaderStart);
const seg = html.slice(loaderStart, i+4000);
fs.writeFileSync("stores/wardrobeclear/data/投放/_live-probe/wpm-loader-and-setup.txt", seg);
// find url construction patterns
for (const kw of ["extensionsBaseUrl","pixel","apiClientId","scriptVersion","\\"].slice(0,4)) {
  let j = seg.indexOf(kw);
  if (j!==-1) console.log("\n["+kw+"] " + seg.slice(Math.max(0,j-300), j+500).replace(/\s+/g," "));
}
// search whole html for "apiClientId:4383523" style or extension url patterns
for (const re of [/extensions\.shopifycdn\.com\/cdn\/shopifycloud\/web-pixels-manager[^"'\s)]{0,200}/g, /pixels\/[a-z0-9\/_-]{5,120}/g]) {
  const ms = [...html.matchAll(re)].map(m=>m[0]).slice(0,10);
  console.log("\npattern " + re + " => " + JSON.stringify([...new Set(ms)],null,1));
}
// search loader for how it builds the script src
const k1 = html.indexOf("extensionsBaseUrl+");
console.log("\nextensionsBaseUrl+ idx=" + k1);
if (k1!==-1) console.log(html.slice(k1-800, k1+800).replace(/\s+/g," "));
