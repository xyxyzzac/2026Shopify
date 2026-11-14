
const fs = require("node:fs");
const html = fs.readFileSync("stores/wardrobeclear/data/投放/_live-probe/home-full.html","utf8");
console.log("chars=" + html.length);
function ctx(kw, before=400, after=900, max=5) {
  let i = html.indexOf(kw); let n=0; const out=[];
  while (i !== -1 && n < max) { out.push(html.slice(Math.max(0,i-before), i+after)); i = html.indexOf(kw, i+1); n++; }
  return out;
}
for (const kw of ["web-pixels-manager","shopify-pixel"]) {
  console.log("\n===== " + kw + " =====");
  ctx(kw,350,900,4).forEach((c,i)=>console.log("["+i+"] "+c.replace(/\s+/g," ")));
}
// any <script id=...> tags containing pixel words
const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
console.log("\nscript tags: " + scripts.length);
const interesting = scripts.filter(m => /pixel|ttq|tiktok|facebook|gtag|klaviyo/i.test(m[1]+m[2]));
console.log("interesting scripts: " + interesting.length);
interesting.forEach((m,i)=>{
  console.log("\n--- script " + i + " attrs: " + m[1].trim());
  console.log("    body head: " + m[2].slice(0,600).replace(/\s+/g," "));
});
// what does web-pixels-manager loader look like
const loaders = [...html.matchAll(/<script[^>]*web-pixels-manager[^>]*>/gi)].map(m=>m[0]);
console.log("\nweb-pixels-manager script tags: " + JSON.stringify(loaders,null,1));
