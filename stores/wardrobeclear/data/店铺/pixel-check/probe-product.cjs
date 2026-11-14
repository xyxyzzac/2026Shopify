
const fs=require('fs'),path=require('path');
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const OUT='stores/wardrobeclear/data/店铺/pixel-check';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await sleep(75000);
  const u='https://wardrobeclear.com/products/homug-mens-tactical-sport-pants-soft-shell-fleece-cargo-trousers-1731407336453673878';
  const r=await fetch(u,{headers:{'User-Agent':UA,'Accept':'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8','Accept-Language':'en-US,en;q=0.9','Sec-Fetch-Mode':'navigate','Sec-Fetch-Site':'none','Sec-Fetch-Dest':'document','Upgrade-Insecure-Requests':'1','Cache-Control':'no-cache'}});
  const t=await r.text();
  const info={url:u,status:r.status,bytes:t.length,challenge:/Verifying your connection|Request Forbidden/.test(t.slice(0,600))};
  if(r.status===200){
    info.bytes=t.length;
    info.tiktok=/analytics\.tiktok\.com|ttq|sdkid/i.test(t);
    info.meta=/connect\.facebook\.net|fbq\s*\(/i.test(t);
    info.google=/googletagmanager|gtag\s*\(|GTM-[A-Z0-9]+/i.test(t);
    info.clarity=/clarity\.ms/i.test(t);
    info.webPixels=/web-pixels-manager|webPixels/i.test(t);
    fs.writeFileSync(path.join(OUT,'product.html'),t);
  }
  console.log(JSON.stringify(info,null,2));
  fs.writeFileSync(path.join(OUT,'product-attempt.json'),JSON.stringify(info,null,2));
})().catch(e=>{console.log('ERR',e.message)});
