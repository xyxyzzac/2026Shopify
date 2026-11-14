
const fs=require('fs'),path=require('path');
const BASE='https://wardrobeclear.com';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const OUT='stores/wardrobeclear/data/店铺/pixel-check';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const MARKERS={tiktok:[/analytics\.tiktok\.com/i,/ttq/i,/TikTok Pixel/i,/sdkid/i],meta:[/connect\.facebook\.net/i,/fbq\s*\(/i],google:[/(?:www\.)?googletagmanager\.com/i,/gtag\s*\(/i,/\bGTM-[A-Z0-9]+/,/\bG-[A-Z0-9]{6,}/],others:[/klaviyo/i,/hotjar/i,/snap\.licdn|sc-static\.net/i,/criteo/i,/taboola/i,/triplewhale/i,/elevar/i,/yotpo/i,/gorgias/i,/judge\.me/i,/loox/i],shopify:[/(?:web-pixels|webPixels)/i,/Shopify\.analytics/i,/trekkie/i]};
(async()=>{
  await sleep(35000);
  const urls=[
    '/products/homug-mens-tactical-sport-pants-soft-shell-fleece-cargo-trousers-1731407336453673878?cb='+Date.now(),
    '/products.json?limit=1&cb='+Date.now(),
  ];
  const ev={fetchedAt:new Date().toISOString(),pages:{}};
  for(const u of urls){
    const r=await fetch(BASE+u,{headers:{'User-Agent':UA,'Accept':'text/html,application/json','Accept-Language':'en-US,en;q=0.9'}});
    const t=await r.text();
    const name=u.startsWith('/products.json')?'productsJson':'product';
    const hits={}; for(const [k,res] of Object.entries(MARKERS)){hits[k]=res.filter(re=>re.test(t)).map(x=>String(x));}
    ev.pages[name]={status:r.status,bytes:t.length,hits,accept:r.headers.get('content-type')};
    if(r.status===200) fs.writeFileSync(path.join(OUT,name+'.html'),t);
    console.log(name,r.status,t.length+'B',JSON.stringify(hits));
    await sleep(13000);
  }
  fs.writeFileSync(path.join(OUT,'pixel-scan2.json'),JSON.stringify(ev,null,2));
  console.log('DONE');
})().catch(e=>{console.log('ERR',e.message);process.exit(1);});
