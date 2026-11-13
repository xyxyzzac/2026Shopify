
const fs=require('fs'), path=require('path');
const BASE='https://wardrobeclear.com';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const OUT='stores/wardrobeclear/data/店铺/核验-2026-11-14';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev={startedAt:new Date().toISOString(),steps:{}};
const H={'User-Agent':UA,'Accept':'text/html,application/json;q=0.9,*/*;q=0.8','Accept-Language':'en-US,en;q=0.9'};
async function once(url,opts={}){const t0=Date.now();const r=await fetch(url,{redirect:'manual',...opts,headers:{...H,...(opts.headers||{})}});const text=await r.text();const hdr={};r.headers.forEach((v,k)=>{if(k!=='set-cookie')hdr[k]=v;});const cookies=(r.headers.getSetCookie?r.headers.getSetCookie():[]).map(c=>c.split(';')[0]);return{url,status:r.status,location:r.headers.get('location'),headers:hdr,cookies,cookie:cookies.join('; '),text,ms:Date.now()-t0};}
const chal=r=>r.status===429||/Verifying your connection/.test(r.text.slice(0,300));
(async()=>{
  const prev=JSON.parse(fs.readFileSync(path.join(OUT,'storefront-probe.json'),'utf8'));
  const cookie=prev.steps.cartAdd.cookie;
  console.log('cooldown 90s...'); await sleep(90000);
  // 1) change cart qty to 2 (returns cart json)
  const ch=await once(BASE+'/cart/change.js',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json',Cookie:cookie},body:JSON.stringify({id:'67879905067241:2162755bb89df89937c25967fdec6aae',quantity:2})});
  let chj=null;try{chj=JSON.parse(ch.text);}catch(e){}
  ev.steps.cartChange2={status:ch.status,total_price:chj&&chj.total_price,item_count:chj&&chj.item_count,currency:chj&&chj.currency,challenged:chal(ch),head:chj?undefined:ch.text.slice(0,120)};
  console.log('cart/change qty2:',JSON.stringify(ev.steps.cartChange2));
  if(challenged(ch)){console.log('still challenged -> stop');fs.writeFileSync(path.join(OUT,'storefront-probe-3.json'),JSON.stringify(ev,null,2));return;}
  await sleep(20000);
  // 2) US rate at >=30
  const us=await once(BASE+'/cart/shipping_rates.json?shipping_address%5Bcountry%5D=United+States&shipping_address%5Bzip%5D=90210',{headers:{Accept:'application/json',Cookie:cookie}});
  let usj=null;try{usj=JSON.parse(us.text);}catch(e){}
  ev.steps.ratesUS_over30={status:us.status,challenged:chal(us),rates:usj&&usj.shipping_rates};
  console.log('US over30:',JSON.stringify(ev.steps.ratesUS_over30).slice(0,600));
  await sleep(20000);
  // 3) platform shipping policy
  const pol=await once(BASE+'/policies/shipping-policy?cb='+Date.now());
  const strip=(html)=>{let s=html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ');const main=(s.match(/<main[\s\S]*?<\/main>/i)||s.match(/<body[\s\S]*?<\/body>/i)||[s])[0];return main.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&rsquo;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();};
  const pt=pol.status===200?strip(pol.text):'';
  ev.steps.platformShippingPolicy={status:pol.status,challenged:chal(pol),textLen:pt.length,text:pt.slice(0,6000)};
  if(pol.status===200) fs.writeFileSync(path.join(OUT,'page_policies_shipping-policy.html'),pol.text);
  console.log('policies/shipping-policy:',pol.status,pt.slice(0,400));
  fs.writeFileSync(path.join(OUT,'storefront-probe-3.json'),JSON.stringify(ev,null,2));
  console.log('DONE');
})().catch(e=>{console.log('ERR',e.stack||e.message);fs.writeFileSync(path.join(OUT,'storefront-probe-3-error.json'),JSON.stringify({error:String(e.stack||e.message),ev},null,2));process.exit(1);});
