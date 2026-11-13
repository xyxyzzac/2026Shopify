
const fs=require('fs'),path=require('path');
const BASE='https://wardrobeclear.com';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const OUT='stores/wardrobeclear/data/店铺/本地化改造/evidence';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev={fetchedAt:new Date().toISOString(),steps:{}};
async function once(url,opts={}){
  const r=await fetch(url,{redirect:'manual',...opts,headers:{'User-Agent':UA,'Accept':'text/html,application/json;q=0.9,*/*;q=0.8','Accept-Language':'de-DE,de;q=0.9,en;q=0.8',...(opts.headers||{})}});
  const text=await r.text(); const hdr={}; r.headers.forEach((v,k)=>{if(k!=='set-cookie')hdr[k]=v;});
  const cookies=(r.headers.getSetCookie?r.headers.getSetCookie():[]).map(c=>c.split(';')[0]);
  return {url,status:r.status,location:r.headers.get('location'),headers:hdr,cookies,cookie:cookies.join('; '),text,ms:Date.now()-t0()};
}
function t0(){return Date.now();}
const chal=r=>r.status===429||/Verifying your connection/.test(r.text.slice(0,300));
const parse=(html)=>({
  htmlLang:(html.match(/<html[^>]*\slang="([^"]*)"/i)||[])[1]||null,
  hreflangs:[...html.matchAll(/<link[^>]+hreflang="([^"]+)"[^>]*>/gi)].map(m=>m[0].slice(0,150)),
  shopifyLocale:(html.match(/"locale":"([^"]+)"/)||html.match(/Shopify\.locale\s*=\s*"([^"]+)"/)||[])[1]||null,
  shopifyCurrency:(html.match(/Shopify\.currency\s*=\s*\{[^}]*"active":"([^"]+)"/)||html.match(/"currency":\{"active":"([^"]+)"/)||[])[1]||null,
  hasLocalizationForm:/form['"]?\s+['"]localization|name="country_code"|name="locale_code"/i.test(html),
  hasCountryButtons:(html.match(/name="country_code"/g)||[]).length,
  hasLanguageButtons:(html.match(/name="locale_code"/g)||[]).length,
  hasCurrencyInput:(html.match(/name="currency_code"/g)||[]).length,
  topBar:/hdt-top-bar/i.test(html),
  footerSelector:/hdt-(currency|language)/i.test(html),
  shopifyRoutes:(html.match(/"root":"([^"]+)"/)||[])[1]||null,
  countriesJson:(html.match(/available_countries|country_code/g)||[]).length,
  bytes:html.length
});
(async()=>{
  // R1: home with German Accept-Language
  const r1=await once(BASE+'/?cb='+Date.now());
  const p1=parse(r1.text);
  ev.steps.home=({status:r1.status,challenged:chal(r1),cookie:r1.cookie,...p1});
  if(r1.status===200) fs.writeFileSync(path.join(OUT,'home-de-accept.html'),r1.text);
  console.log('R1 home:',JSON.stringify(ev.steps.home).slice(0,900));
  if(chal(r1)){fs.writeFileSync(path.join(OUT,'loc-probe.json'),JSON.stringify(ev,null,2));return;}
  await sleep(12000);
  // R2: ?locale=de
  const r2=await once(BASE+'/?locale=de&cb='+Date.now());
  ev.steps.localeDe={status:r2.status,location:r2.location,htmlLang:parse(r2.text).htmlLang,challenged:chal(r2)};
  console.log('R2 ?locale=de:',JSON.stringify(ev.steps.localeDe));
  await sleep(12000);
  // R3: ?country=DE&currency=EUR
  const r3=await once(BASE+'/?country=DE&currency=EUR&cb='+Date.now());
  const p3=parse(r3.text);
  ev.steps.countryDeCurrencyEur={status:r3.status,location:r3.location,challenged:chal(r3),cookie:r3.cookie,currency:p3.shopifyCurrency,htmlLang:p3.htmlLang};
  console.log('R3 ?country=DE&currency=EUR:',JSON.stringify(ev.steps.countryDeCurrencyEur));
  await sleep(12000);
  // R4: cart.js with those cookies
  const r4=await once(BASE+'/cart.js',{headers:{Accept:'application/json','Accept-Language':'de-DE,de;q=0.9',Cookie:r3.cookie}});
  let cj=null;try{cj=JSON.parse(r4.text);}catch(e){}
  ev.steps.cartJsAfterCountryCookie={status:r4.status,challenged:chal(r4),currency:cj&&cj.currency,total_price:cj&&cj.total_price};
  console.log('R4 cart.js:',JSON.stringify(ev.steps.cartJsAfterCountryCookie));
  fs.writeFileSync(path.join(OUT,'loc-probe.json'),JSON.stringify(ev,null,2));
  console.log('DONE');
})().catch(e=>{console.log('ERR',e.stack||e.message);fs.writeFileSync(path.join(OUT,'loc-probe-error.json'),JSON.stringify({error:String(e.stack||e.message),ev},null,2));process.exit(1);});
