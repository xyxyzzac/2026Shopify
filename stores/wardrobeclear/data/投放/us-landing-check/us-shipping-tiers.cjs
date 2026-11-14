
const fs=require("node:fs");
const CDP="http://127.0.0.1:9222";
const OUT="stores/wardrobeclear/data/投放/us-landing-check";
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
class C{constructor(u){this.u=u;this.id=0;this.p=new Map();}
 async connect(){this.ws=new WebSocket(this.u);await new Promise((res,rej)=>{this.ws.addEventListener("open",res);this.ws.addEventListener("error",()=>rej(new Error("ws")));setTimeout(()=>rej(new Error("timeout")),15000);});this.ws.addEventListener("message",e=>this.on(e.data));return this;}
 send(m,p={}){const id=++this.id;this.ws.send(JSON.stringify({id,method:m,params:p}));return new Promise((res,rej)=>{this.p.set(id,{res,rej});setTimeout(()=>{if(this.p.has(id)){this.p.delete(id);rej(new Error("to"));}},30000);});}
 on(raw){let m;try{m=JSON.parse(raw);}catch{return;}if(m.id&&this.p.has(m.id)){const q=this.p.get(m.id);this.p.delete(m.id);m.error?q.rej(new Error(m.error.message)):q.res(m.result);}}
 async eval(e){const r=await this.send("Runtime.evaluate",{expression:e,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return {__error:String(r.exceptionDetails.text||"exc")};return r.result?r.result.value:null;}
 async nav(u,w=7000){await this.send("Page.navigate",{url:u});await sleep(w);}}
(async()=>{
 const tab=await (await fetch(CDP+"/json/new?about:blank",{method:"PUT"})).json();
 const c=new C(tab.webSocketDebuggerUrl);await c.connect();
 await c.send("Page.enable");await c.send("Runtime.enable");
 await c.nav("https://wardrobeclear.com/?country=US&cbt="+Date.now(),8000);
 const out={generatedAt:new Date().toISOString(),tests:[]};
 // find variants by price from live products.json
 const variantsRaw=await c.eval("(async()=>{const r=await fetch('/products.json?limit=250');const j=await r.json();const vs=[];for(const p of j.products){for(const v of p.variants){vs.push({vid:v.id,price:v.price,pid:p.id,title:p.title.slice(0,40)});}}return JSON.stringify(vs);})()");
 const variants=JSON.parse(variantsRaw);
 const pick=(price)=>variants.find(v=>String(v.price)===String(price));
 const v990=pick("9.90")||pick("9.9"); const v2560=pick("25.60");
 console.log("picked:", JSON.stringify({v990,v2560}));
 const US="shipping_address[country]=United%20States&shipping_address[province]=California&shipping_address[zip]=90001";
 const runCase=async(label,items)=>{
   await c.eval("(async()=>{await fetch('/cart/clear.js',{method:'POST'});return 1;})()");
   await sleep(800);
   const addRes=await c.eval("(async()=>{const r=await fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:"+JSON.stringify(items)+"})});const t=await r.text();return JSON.stringify({status:r.status,body:t.slice(0,200)});})()");
   await sleep(1500);
   const cart=await c.eval("(async()=>{const r=await fetch('/cart.js');const j=await r.json();return JSON.stringify({currency:j.currency,total_price:j.total_price,item_count:j.item_count});})()");
   const rates=await c.eval("(async()=>{const r=await fetch('/cart/shipping_rates.json?"+US+"');const j=await r.json();return JSON.stringify({status:r.status,rates:(j.shipping_rates||[]).map(function(x){return {name:x.name,price:x.price,currency:x.currency,days:x.delivery_days};}),errors:j.errors||null});})()");
   const rec={label,add:addRes,cart:cart,rates:rates};
   out.tests.push(rec);
   console.log("\n=== "+label);
   console.log(" add: "+addRes);
   console.log(" cart: "+cart);
   console.log(" rates: "+rates);
 };
 if(v990) await runCase("subtotal_$9.90",[{id:v990.vid,quantity:1}]);
 if(v2560) await runCase("subtotal_$25.60",[{id:v2560.vid,quantity:1}]);
 if(v2560) await runCase("subtotal_$51.20 (2x25.60)",[{id:v2560.vid,quantity:2}]);
 if(v2560&&v990) await runCase("subtotal_$35.50 (25.60+9.90)",[{id:v2560.vid,quantity:1},{id:v990.vid,quantity:1}]);
 fs.writeFileSync(OUT+"/us-shipping-tiers.json",JSON.stringify(out,null,1));
 console.log("\nwrote us-shipping-tiers.json");
 process.exit(0);
})().catch(e=>{console.error("FATAL "+(e&&e.stack?e.stack:e));process.exit(1);});
