
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36";
async function probe(url){
  try{ const r=await fetch(url,{headers:{"User-Agent":UA}}); const t=await r.text();
    console.log("GET "+url+" -> "+r.status+" bytes="+t.length);
    if(r.status===200){
      for(const kw of ["tiktok","analytics.tiktok","apiClientId","pixels/","worker"]) {
        const n=(t.match(new RegExp(kw,"gi"))||[]).length;
        if(n) console.log("   "+kw+"="+n);
      }
      return t;
    }
  }catch(e){console.log("GET "+url+" ERR "+e.message);} return null;
}
(async()=>{
  await probe("https://wardrobeclear.com/cdn/shopifycloud/web-pixels-manager/wpm/b7c8e7afaw45178ba9pf12000acme993a4d3m.js");
  await probe("https://extensions.shopifycdn.com/cdn/shopifycloud/web-pixels-manager/wpm/b22e92c2ad45662f435e4801458fb78ccm.js");
  // TikTok SDK sanity endpoint for the pixelCode found in config
  const t=await probe("https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=DBS9BFJC77U80KC0LM40&lib=ttq");
  if(t){ console.log("   sdk head: " + t.slice(0,200).replace(/\s+/g," ")); }
})();
