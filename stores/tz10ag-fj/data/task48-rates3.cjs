const fs=require('fs');
const BASE='https://glomyx.com';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
let cookie='';
async function req(url,opts,tries){ opts=opts||{}; tries=tries||4;
 for(let i=1;i<=tries;i++){
  const headers=Object.assign({'User-Agent':UA,'Accept':'application/json','Accept-Language':'en-US,en;q=0.9'},opts.headers||{});
  if(cookie) headers.Cookie=cookie;
  let r; try{r=await fetch(url,{method:opts.method||'GET',headers,body:opts.body,redirect:'manual'});}catch(e){await sleep(8000);continue;}
  const setc=r.headers.getSetCookie?r.headers.getSetCookie():[]; if(setc.length) cookie=setc.map(c=>c.split(';')[0]).join('; ');
  const t=await r.text();
  if(r.status===429 && i<tries){ console.log('429 retry '+i+' '+url); await sleep(20000); continue; }
  return {status:r.status,text:t};
 }
 return {status:0,text:''};
}
(async()=>{
 const out={testedAt:new Date().toISOString(),cart:null,results:[]};
 await req(BASE+'/'); await sleep(3000);
 await req(BASE+'/cart/clear.js',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:'{}'}); await sleep(2500);
 await req(BASE+'/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json','X-Requested-With':'XMLHttpRequest'},body:JSON.stringify({id:68123666153560,quantity:1})}); await sleep(3000);
 const cartResp=await req(BASE+'/cart.js',{headers:{'Accept':'application/json'}});
 let cart=null; try{cart=JSON.parse(cartResp.text);}catch(e){}
 out.cart={total:cart?cart.total_price:null,currency:cart?cart.currency:null,item_count:cart?cart.item_count:null};
 console.log('CART',JSON.stringify(out.cart));
 const tests=[
  ['DE','10115','Teststrasse 1','Berlin',''],
  ['FR','75001','1 Rue de Rivoli','Paris',''],
  ['CH','8001','Bahnhofstrasse 1','Zurich','ZH'],
  ['AT','1010','Stephansplatz 1','Vienna',''],
  ['GB','SW1A 1AA','1 Downing St','London','England'],
  ['SE','11122','Drottninggatan 1','Stockholm',''],
  ['NO','0150','Karl Johans gate 1','Oslo',''],
  ['ES','28001','Calle de Alcala 1','Madrid','Madrid'],
 ];
 for(const t of tests){
  await sleep(6000);
  let qs='/cart/shipping_rates.json?shipping_address[country]='+t[0]+'&shipping_address[zip]='+encodeURIComponent(t[1])+'&shipping_address[address1]='+encodeURIComponent(t[2])+'&shipping_address[city]='+encodeURIComponent(t[3]);
  if(t[4]) qs+='&shipping_address[province]='+encodeURIComponent(t[4]);
  const r=await req(BASE+qs,{headers:{'Accept':'application/json'}});
  let p=null; try{p=JSON.parse(r.text);}catch(e){}
  const rates=p&&p.shipping_rates?p.shipping_rates:[];
  out.results.push({country:t[0],province:t[4],status:r.status,rateCount:rates.length,rates:rates.map(x=>({name:x.name,price:x.price,days:x.delivery_days,currency:x.currency})),raw:p?null:r.text.slice(0,200)});
  console.log(t[0],'status',r.status,'rates',JSON.stringify(rates.map(x=>({n:x.name,p:x.price,d:x.delivery_days,c:x.currency}))));
 }
 fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task48-rates-lead-method.json',JSON.stringify(out,null,1));
 console.log('SAVED');
})().catch(e=>{console.error('ERR '+e.message);process.exit(1);});
