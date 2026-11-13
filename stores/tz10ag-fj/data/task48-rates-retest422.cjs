const fs=require('fs');
const BASE='https://glomyx.com';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const LOG=(s)=>console.log(new Date().toISOString().slice(11,19)+' '+s);
let cookie='';
async function req(url,opts,tries,wait429){ opts=opts||{}; tries=tries||6; wait429=wait429||25000;
 for(let i=1;i<=tries;i++){
  const headers=Object.assign({'User-Agent':UA,'Accept':'application/json','Accept-Language':'en-US,en;q=0.9'},opts.headers||{});
  if(cookie) headers.Cookie=cookie;
  let r; try{r=await fetch(url,{method:opts.method||'GET',headers,body:opts.body,redirect:'manual'});}catch(e){await sleep(9000);continue;}
  const setc=r.headers.getSetCookie?r.headers.getSetCookie():[]; if(setc.length) cookie=setc.map(c=>c.split(';')[0]).join('; ');
  const t=await r.text();
  if(r.status===429&&i<tries){LOG('429 retry '+i);await sleep(wait429);continue;}
  return {status:r.status,text:t};
 }
 return {status:0,text:''};
}
(async()=>{
 await sleep(5000);
 await req(BASE+'/',{},6,25000); await sleep(8000);
 const perm=await req(BASE+'/cart/'+68123666153560+':1',{},3,20000); LOG('permalink '+perm.status); await sleep(8000);
 const cartResp=await req(BASE+'/cart.js',{headers:{'Accept':'application/json'}},5,25000);
 let cart=null; try{cart=JSON.parse(cartResp.text);}catch(e){}
 LOG('cart '+JSON.stringify(cart?{items:cart.item_count,total:cart.total_price}:null));
 if(!cart||!cart.item_count){LOG('NO CART'); return;}
 const tests=[
  ['IE','D02 X285','1 OConnell Street','Dublin','Dublin'],
  ['MT','VLT 1117','Republic Street 1','Valletta',''],
  ['NL','1012 AB','Damrak 1','Amsterdam',''],
  ['RO','010011','Calea Victoriei 1','Bucharest','Bucharest'],
 ];
 const out=[];
 for(const t of tests){
  await sleep(7000);
  let qs='/cart/shipping_rates.json?shipping_address[country]='+t[0]+'&shipping_address[zip]='+encodeURIComponent(t[1])+'&shipping_address[address1]='+encodeURIComponent(t[2])+'&shipping_address[city]='+encodeURIComponent(t[3]);
  if(t[4]) qs+='&shipping_address[province]='+encodeURIComponent(t[4]);
  const r=await req(BASE+qs,{headers:{'Accept':'application/json'}},5,30000);
  let p=null; try{p=JSON.parse(r.text);}catch(e){}
  const rates=p&&p.shipping_rates?p.shipping_rates:[];
  out.push({country:t[0],province:t[4],zip:t[1],status:r.status,rates:rates.map(x=>({name:x.name,price:x.price,days:x.delivery_days,currency:x.currency})),raw:p?null:r.text.slice(0,150)});
  LOG(t[0]+' status='+r.status+' rates='+JSON.stringify(rates.map(x=>x.name+' '+x.price+' '+x.currency)));
 }
 fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task48-rates-retest422.json',JSON.stringify(out,null,1));
})().catch(e=>{LOG('ERR '+e.message);process.exit(1);});
