const fs=require('fs');
const BASE='https://glomyx.com';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
let cookie='';
async function req(url,opts,tries){ opts=opts||{}; tries=tries||5;
 for(let i=1;i<=tries;i++){
  const headers=Object.assign({'User-Agent':UA,'Accept':'application/json','Accept-Language':'en-US,en;q=0.9'},opts.headers||{});
  if(cookie) headers.Cookie=cookie;
  let r; try{r=await fetch(url,{method:opts.method||'GET',headers,body:opts.body,redirect:'manual'});}catch(e){await sleep(9000);continue;}
  const setc=r.headers.getSetCookie?r.headers.getSetCookie():[]; if(setc.length) cookie=setc.map(c=>c.split(';')[0]).join('; ');
  const t=await r.text(); if(r.status===429&&i<tries){await sleep(25000);continue;}
  return {status:r.status,text:t};
 }
}
(async()=>{
 await req(BASE+'/'); await sleep(8000);
 await req(BASE+'/cart/'+68123666153560+':1',{},3); await sleep(8000);
 const cartResp=await req(BASE+'/cart.js',{headers:{'Accept':'application/json'}}); let cart=null; try{cart=JSON.parse(cartResp.text);}catch(e){}
 console.log('cart items',cart?cart.item_count:'?');
 if(!cart||!cart.item_count) return;
 const variants=[
  ['RO','010011','Bucharest',null],
  ['RO','010011','Bucharest','București'],
  ['RO','010011','Bucharest','Bucureşti'],
 ];
 const out=[];
 for(const t of variants){
  await sleep(7000);
  let qs='/cart/shipping_rates.json?shipping_address[country]=RO&shipping_address[zip]='+encodeURIComponent(t[1])+'&shipping_address[address1]=Calea+Victoriei+1&shipping_address[city]='+encodeURIComponent(t[2]);
  if(t[3]) qs+='&shipping_address[province]='+encodeURIComponent(t[3]);
  const r=await req(BASE+qs,{headers:{'Accept':'application/json'}});
  out.push({variant:t[3]||'none',status:r.status,body:r.text.slice(0,300)});
  console.log('RO variant',t[3]||'none','status',r.status,'body',r.text.slice(0,200));
 }
 fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task48-RO-retest.json',JSON.stringify(out,null,1));
})().catch(e=>{console.error('ERR '+e.message);process.exit(1);});
