
const fs=require('fs'), path=require('path');
const BASE='https://wardrobeclear.com';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const OUT='stores/wardrobeclear/data/店铺/核验-2026-11-14';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev={ fetchedAt:new Date().toISOString(), note:'paced retry after Cloudflare challenge', steps:{} };
const H={'User-Agent':UA,'Accept':'text/html,application/json;q=0.9,*/*;q=0.8','Accept-Language':'en-US,en;q=0.9'};
async function once(url,opts={}){
  const t0=Date.now();
  const r=await fetch(url,{redirect:'manual',...opts,headers:{...H,...(opts.headers||{})}});
  const text=await r.text();
  const hdr={}; r.headers.forEach((v,k)=>{if(k!=='set-cookie')hdr[k]=v;});
  const cookies=(r.headers.getSetCookie?r.headers.getSetCookie():[]).map(c=>c.split(';')[0]);
  return {url,status:r.status,location:r.headers.get('location'),headers:hdr,cookies,cookie:cookies.join('; '),text,ms:Date.now()-t0};
}
const isChallenge=(r)=>r.status===429 || /Verifying your connection/.test(r.text.slice(0,400));
async function get(url,opts={}){
  let r=await once(url,opts);
  if(isChallenge(r)){ console.log('  challenge on',url,'-> wait 25s retry'); await sleep(25000); r=await once(url,opts); }
  return r;
}
(async()=>{
  // Step A: cart with qty 2 => total above $30 (variant price 23.98)
  const VID=67879905067241, PRICE=23.98, QTY=2;
  const add=await get(BASE+'/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({items:[{id:VID,quantity:QTY}]})});
  ev.steps.cartAddQty2={status:add.status,bytes:add.text.length,head:add.text.slice(0,200)};
  console.log('cart/add qty2:',add.status);
  const cookie=add.cookie;
  await sleep(12000);

  const cart=await get(BASE+'/cart.js',{headers:{Accept:'application/json',Cookie:cookie}});
  let cj=null; try{cj=JSON.parse(cart.text);}catch(e){}
  ev.steps.cartOver30={status:cart.status,item_count:cj&&cj.item_count,total_price:cj&&cj.total_price,currency:cj&&cj.currency};
  console.log('cart.js:',JSON.stringify(ev.steps.cartOver30));
  await sleep(15000);

  const us=await get(BASE+'/cart/shipping_rates.json?shipping_address%5Bcountry%5D='+encodeURIComponent('United States')+'&shipping_address%5Bzip%5D=90210',{headers:{Accept:'application/json',Cookie:cookie}});
  let usj=null; try{usj=JSON.parse(us.text);}catch(e){}
  ev.steps.ratesUS_over30={status:us.status,rates:usj&&usj.shipping_rates};
  console.log('US over30 rates:',JSON.stringify(ev.steps.ratesUS_over30).slice(0,500));
  await sleep(18000);

  const de=await get(BASE+'/cart/shipping_rates.json?shipping_address%5Bcountry%5D='+encodeURIComponent('Germany')+'&shipping_address%5Bzip%5D=10115',{headers:{Accept:'application/json',Cookie:cookie}});
  let dej=null; try{dej=JSON.parse(de.text);}catch(e){}
  ev.steps.ratesDE_over30={status:de.status,rates:dej&&dej.shipping_rates,head:dej?undefined:de.text.slice(0,120)};
  console.log('DE over30 rates:',JSON.stringify(ev.steps.ratesDE_over30).slice(0,500));
  await sleep(18000);

  const pol=await get(BASE+'/policies/shipping-policy?cb='+Date.now());
  const strip=(html)=>{let s=html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ');const main=(s.match(/<main[\s\S]*?<\/main>/i)||s.match(/<body[\s\S]*?<\/body>/i)||[s])[0];return main.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&rsquo;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();};
  const ptext=pol.status===200?strip(pol.text):'';
  ev.steps.platformShippingPolicy={status:pol.status,title:(pol.text.match(/<title>([\s\S]*?)<\/title>/i)||[])[1]||null,textLen:ptext.length,text:ptext.slice(0,6000)};
  if(pol.status===200) fs.writeFileSync(path.join(OUT,'page_policies_shipping-policy.html'),pol.text);
  console.log('platform shipping policy:',pol.status,ptext.slice(0,400));

  fs.writeFileSync(path.join(OUT,'storefront-probe-2.json'),JSON.stringify(ev,null,2));
  console.log('DONE');
})().catch(e=>{console.log('ERR',e.stack||e.message);fs.writeFileSync(path.join(OUT,'storefront-probe-2-error.json'),JSON.stringify({error:String(e.stack||e.message),ev},null,2));process.exit(1);});
