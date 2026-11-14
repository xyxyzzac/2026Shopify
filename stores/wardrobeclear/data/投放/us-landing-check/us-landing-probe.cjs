
const fs = require("node:fs");
const CDP = "http://127.0.0.1:9222";
const OUT = "stores/wardrobeclear/data/投放/us-landing-check";
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(...a);

class C {
  constructor(wsUrl){ this.wsUrl=wsUrl; this.id=0; this.pending=new Map(); }
  async connect(){
    this.ws=new WebSocket(this.wsUrl);
    await new Promise((res,rej)=>{ this.ws.addEventListener("open",res); this.ws.addEventListener("error",e=>rej(new Error("ws"))); setTimeout(()=>rej(new Error("ws timeout")),15000); });
    this.ws.addEventListener("message",ev=>this.onMsg(ev.data));
    return this;
  }
  send(method,params={},sessionId){
    const id=++this.id; const m={id,method,params}; if(sessionId) m.sessionId=sessionId;
    this.ws.send(JSON.stringify(m));
    return new Promise((res,rej)=>{ this.pending.set(id,{res,rej}); setTimeout(()=>{ if(this.pending.has(id)){this.pending.delete(id); rej(new Error("timeout "+method));} },30000); });
  }
  onMsg(raw){ let m; try{m=JSON.parse(raw);}catch{return;}
    if(m.id&&this.pending.has(m.id)){ const p=this.pending.get(m.id); this.pending.delete(m.id); m.error?p.rej(new Error(m.error.message)):p.res(m.result); }
  }
  async eval(expr){
    const r=await this.send("Runtime.evaluate",{expression:expr,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails) return {__error:r.exceptionDetails.text||"exception"};
    return r.result?r.result.value:null;
  }
  async nav(url,waitMs=7000){ await this.send("Page.navigate",{url}); await sleep(waitMs); }
}

const SNAP = "(function(){try{"
+"var s=window.Shopify||{};"
+"return JSON.stringify({"
+"href:location.href, pathname:location.pathname, lang:document.documentElement.lang,"
+"shopifyLocale:s.locale||null, shopifyCountry:s.country||null,"
+"currencyActive:(s.currency&&s.currency.active)||null,"
+"currencyRate:(s.currency&&s.currency.rate)||null,"
+"currencyAll:Object.keys((s.currency&&s.currency.active)?{x:1}:{}),"
+"routes:(s.routes&&{root:s.routes.root})||null,"
+"cookies:document.cookie,"
+"title:document.title"
+"});}catch(e){return JSON.stringify({__err:String(e)});}})()";

(async()=>{
  const tabRes = await fetch(CDP+"/json/new?about:blank",{method:"PUT"});
  const tab = await tabRes.json();
  const c = new C(tab.webSocketDebuggerUrl); await c.connect();
  await c.send("Page.enable"); await c.send("Runtime.enable"); await c.send("Network.enable");
  // clean slate: clear cookies so "default" is geo default, not leftover localization
  await c.send("Network.clearBrowserCookies").catch(()=>{});
  await sleep(500);
  const res = { generatedAt:new Date().toISOString(), tab:{id:tab.id}, scenarios:{} };

  const run = async (name, url, prep) => {
    log("\n=== "+name+" :: "+url);
    if(prep) await prep();
    await c.nav(url, 8000);
    const snap = await c.eval(SNAP);
    let parsed; try{ parsed = JSON.parse(snap); }catch(e){ parsed={raw:snap}; }
    res.scenarios[name] = parsed;
    log(JSON.stringify(parsed,null,1).slice(0,1500));
    return parsed;
  };

  // A) default (no param), cookies cleared
  await run("A_default_no_param","https://wardrobeclear.com/?cbt="+Date.now());
  // B) ?country=US
  await run("B_country_US","https://wardrobeclear.com/?country=US&cbt="+Date.now());
  // C) ?country=US&currency=USD
  await run("C_country_US_currency_USD","https://wardrobeclear.com/?country=US&currency=USD&cbt="+Date.now());
  // D) ?locale=en-US
  await run("D_locale_en_US","https://wardrobeclear.com/?locale=en-US&cbt="+Date.now());
  // E) product page with country=US
  const prodPath = "/products/fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants";
  await c.nav("https://wardrobeclear.com/?country=US&cbt="+Date.now(),6000);
  log("\n=== E_product_with_country_US");
  await c.nav("https://wardrobeclear.com"+prodPath+"?country=US&cbt="+Date.now(), 8000);
  const pdp = JSON.parse(await c.eval(SNAP));
  const priceText = await c.eval("(function(){var el=document.querySelector('.price, .price__container, [class*=price]'); return el?el.innerText.slice(0,200):null;})()");
  const priceTexts = await c.eval("(function(){var out=[];document.querySelectorAll('[class*=price]').forEach(function(e){var t=(e.innerText||'').trim(); if(t&&t.length<40) out.push(t);});return out.slice(0,12);})()");
  pdp.priceText = priceText; pdp.priceTexts = priceTexts;
  res.scenarios.E_product_country_US = pdp;
  log(JSON.stringify(pdp,null,1).slice(0,1800));

  // F) add to cart under US localization, then cart.js + shipping rates for US
  log("\n=== F_cart_us");
  const add = await c.eval("(async()=>{const r=await fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:[{id:67879803814121,quantity:1}]})});const j=await r.json();return JSON.stringify({status:r.status,item_count:j.item_count});})()");
  const cartJs = await c.eval("(async()=>{const r=await fetch('/cart.js');const j=await r.json();return JSON.stringify({status:r.status,currency:j.currency,item_count:j.item_count,total_price:j.total_price,items:(j.items||[]).map(function(x){return {id:x.id,price:x.price,final_price:x.final_price,variant_id:x.variant_id};})});})()");
  const rates = await c.eval("(async()=>{try{const r=await fetch('/cart/shipping_rates.json?shipping_address[country]=United%20States&shipping_address[province]=California&shipping_address[zip]=90001',{headers:{'Accept':'application/json'}});const t=await r.text();return JSON.stringify({status:r.status,body:t.slice(0,1500)});}catch(e){return JSON.stringify({__err:String(e)});}})()");
  res.scenarios.F_cart_us = { add, cartJs, rates };
  log("add="+add); log("cartJs="+cartJs); log("rates="+String(rates).slice(0,1500));

  // G) checkout under US localization
  log("\n=== G_checkout_us");
  await c.nav("https://wardrobeclear.com/checkout", 12000);
  const chkHref = await c.eval("location.href");
  const chk = JSON.parse(await c.eval(SNAP));
  const bodyText = await c.eval("(function(){return document.body?document.body.innerText.slice(0,1200):null;})()");
  const shippingCountry = await c.eval("(function(){try{var sels=document.querySelectorAll('select[name*=\"country\"], select[name=\"countryCode\"], [autocomplete=\"country\"]');return Array.prototype.map.call(sels,function(s){return {name:s.name,value:s.value};});}catch(e){return String(e);}})()");
  res.scenarios.G_checkout_us = { href:chkHref, snap:chk, bodyText, shippingCountrySelects: shippingCountry };
  log("checkout href="+chkHref);
  log(JSON.stringify(chk,null,1).slice(0,1200));
  log("bodyTextHead="+String(bodyText).slice(0,600));
  log("countrySelects="+JSON.stringify(shippingCountry));

  fs.writeFileSync(OUT+"/us-landing.json", JSON.stringify(res,null,1));
  log("\nwrote "+OUT+"/us-landing.json");
  process.exit(0);
})().catch(e=>{ console.error("FATAL "+(e&&e.stack?e.stack:e)); process.exit(1); });
