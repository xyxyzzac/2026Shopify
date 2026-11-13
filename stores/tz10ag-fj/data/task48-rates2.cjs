const fs=require('fs');
const BASE='https://glomyx.com';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
let cookie='';
async function req(url,opts,tries){ opts=opts||{}; tries=tries||5;
 for(let i=1;i<=tries;i++){
  const headers=Object.assign({'User-Agent':UA,'Accept':'application/json','Accept-Language':'en-US,en;q=0.9'},opts.headers||{});
  if(cookie) headers.Cookie=cookie;
  let r; try{r=await fetch(url,{method:opts.method||'GET',headers,body:opts.body,redirect:'manual'});}catch(e){await sleep(7000);continue;}
  const setc=r.headers.getSetCookie?r.headers.getSetCookie():[]; if(setc.length) cookie=setc.map(c=>c.split(';')[0]).join('; ');
  const t=await r.text(); if(r.status===429&&i<tries){await sleep(15000);continue;}
  return {status:r.status,text:t};
 }
}
(async()=>{
 await req(BASE+'/'); await sleep(3000);
 await req(BASE+'/cart/clear.js',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:'{}'}); await sleep(2500);
 await req(BASE+'/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json','X-Requested-With':'XMLHttpRequest'},body:JSON.stringify({id:68123629748312,quantity:1})}); await sleep(3000);
 const cart=JSON.parse((await req(BASE+'/cart.js',{headers:{'Accept':'application/json'}})).text);
 console.log('cart total',cart.total_price,'currency',cart.currency);
 const out=[];
 for(const t of [['DE','10115','Teststrasse 1','Berlin',''],['GB','SW1A 1AA','1 Downing St','London',''],['CH','8001','Bahnhofstrasse 1','Zurich',''],['FR','75001','1 Rue de Rivoli','Paris','']]){
  await sleep(6000);
  let qs='/cart/shipping_rates.json?shipping_address[country]='+t[0]+'&shipping_address[zip]='+encodeURIComponent(t[1])+'&shipping_address[address1]='+encodeURIComponent(t[2])+'&shipping_address[city]='+encodeURIComponent(t[3]);
  const r=await req(BASE+qs,{headers:{'Accept':'application/json'}}); let p=null; try{p=JSON.parse(r.text);}catch(e){}
  out.push({country:t[0],status:r.status,rates:p&&p.shipping_rates?p.shipping_rates:r.text.slice(0,150)});
  console.log(t[0],r.status,JSON.stringify(out[out.length-1].rates));
 }
 fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task48-shipping-rates-retry.json',JSON.stringify(out,null,1));
})().catch(e=>{console.error('ERR '+e.message);process.exit(1);});