
const fs=require("node:fs");
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36";
const base="https://extensions.shopifycdn.com/cdn/shopifycloud/web-pixels-manager";
async function get(url){
  try{
    const r=await fetch(url,{headers:{"User-Agent":UA}});
    const t=await r.text();
    console.log("GET "+url+" -> "+r.status+" bytes="+t.length);
    return t;
  }catch(e){console.log("GET "+url+" ERROR "+e.message);return null;}
}
(async()=>{
  const bundleUrl=base+"/wpm/b7c8e7afaw45178ba9pf12000acme993a4d3m.js";
  const b=await get(bundleUrl);
  if(b){
    fs.writeFileSync("stores/wardrobeclear/data/投放/_live-probe/wpm-bundle-m.js",b);
    for(const kw of ["tiktok","TIKTOK","analytics.tiktok","pixels/","sandbox","worker","apiClientId"]){
      const n=(b.match(new RegExp(kw,"gi"))||[]).length;
      console.log("  "+kw+" : "+n);
      if(n>0 && n<8){let i=b.indexOf(kw); while(i!==-1){console.log("     ..."+b.slice(Math.max(0,i-200),i+300).replace(/\s+/g," ")); i=b.indexOf(kw,i+1);}}
    }
    // look for pixel bundle url construction
    for(const re of [/["'`]\/[a-z0-9\/_-]*(pixels?|pixel)[a-z0-9\/_-]*["'`]/gi]){
      const ms=[...b.matchAll(re)].map(m=>m[0]);
      console.log("  url-ish: "+JSON.stringify([...new Set(ms)].slice(0,10)));
    }
  }
})();
