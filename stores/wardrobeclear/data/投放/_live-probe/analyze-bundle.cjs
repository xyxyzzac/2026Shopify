
const fs=require("node:fs");
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36";
(async()=>{
  const r=await fetch("https://wardrobeclear.com/cdn/wpm/b7c8e7afaw45178ba9pf12000acme993a4d3m.js",{headers:{"User-Agent":UA}});
  const b=await r.text();
  fs.writeFileSync("stores/wardrobeclear/data/投放/_live-probe/wpm-bundle-real.js",b);
  console.log("bundle="+b.length);
  for(const kw of ["extensions.shopifycdn.com","extensionsBaseUrl","scriptVersion","/pixels","pixel_bundle","bundle_url","shopifycdn.com/cdn/shopifycloud/web-pixels-manager","web-pixels-manager"]){
    let idxs=[],j=b.indexOf(kw);
    while(j!==-1&&idxs.length<4){idxs.push(j);j=b.indexOf(kw,j+1);}
    console.log("\n=== "+kw+" x"+idxs.length+" ===");
    idxs.forEach(j=>console.log("   ..."+b.slice(Math.max(0,j-220),j+340).replace(/\s+/g," ")));
  }
  const t=b.toLowerCase().indexOf("tiktok");
  console.log("\n[tiktok] ctx: "+b.slice(Math.max(0,t-300),t+300).replace(/\s+/g," "));
})();
