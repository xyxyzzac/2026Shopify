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
  let r; try{r=await fetch(url,{method:opts.method||'GET',headers,body:opts.body,redirect:'manual'});}catch(e){LOG('fetch err'); await sleep(10000); continue;}
  const setc=r.headers.getSetCookie?r.headers.getSetCookie():[]; if(setc.length) cookie=setc.map(c=>c.split(';')[0]).join('; ');
  const t=await r.text();
  if(r.status===429 && i<tries){ LOG('429 retry '+i+' '+url.split('?')[0]); await sleep(wait429); continue; }
  return {status:r.status,text:t};
 }
 return {status:0,text:''};
}
const COUNTRIES=[
 ['AT','1010','Stephansplatz 1','Vienna',''],
 ['BE','1000','Grand Place 1','Brussels',''],
 ['BG','1000','Vitosha Blvd 1','Sofia',''],
 ['HR','10000','Ilica 1','Zagreb',''],
 ['CY','1010','Ledra Street 1','Nicosia',''],
 ['CZ','11000','Vaclavske namesti 1','Prague',''],
 ['DE','10115','Invalidenstrasse 1','Berlin',''],
 ['DK','1000','Ostergade 1','Copenhagen',''],
 ['EE','10111','Narva mnt 1','Tallinn',''],
 ['ES','28001','Calle de Alcala 1','Madrid','Madrid'],
 ['FI','00100','Mannerheimintie 1','Helsinki',''],
 ['FR','75001','1 Rue de Rivoli','Paris',''],
 ['GR','10558','Ermou 1','Athens',''],
 ['HU','1011','Batthyany ter 1','Budapest',''],
 ['IE','D01 F5P2','OConnell Street 1','Dublin',''],
 ['IT','00100','Via del Corso 1','Rome','Roma'],
 ['LT','01100','Gedimino pr 1','Vilnius',''],
 ['LU','1011','Avenue de la Liberte 1','Luxembourg',''],
 ['LV','1010','Brivibas iela 1','Riga',''],
 ['MT','1000','Republic Street 1','Valletta',''],
 ['NL','1012','Damrak 1','Amsterdam',''],
 ['PL','00-001','Nowy Swiat 1','Warsaw',''],
 ['PT','1000-001','Rua Augusta 1','Lisbon','Lisboa'],
 ['RO','010011','Calea Victoriei 1','Bucharest',''],
 ['SE','11122','Drottninggatan 1','Stockholm',''],
 ['SI','1000','Presernova cesta 1','Ljubljana',''],
 ['SK','811 01','Obchodna 1','Bratislava',''],
 ['GB','SW1A 1AA','1 Downing St','London','England'],
 ['CH','8001','Bahnhofstrasse 1','Zurich','ZH'],
 ['NO','0150','Karl Johans gate 1','Oslo',''],
];
(async()=>{
 LOG('cooldown 420s start'); await sleep(420000);
 const out={testedAt:new Date().toISOString(),cart:null,results:[]};
 LOG('after cooldown');
 const root=await req(BASE+'/',{},8,30000); LOG('root status '+root.status); await sleep(15000);
 // cart permalink approach
 const perm=await req(BASE+'/cart/'+68123666153560+':1',{headers:{'Accept':'text/html'}},3,20000); LOG('permalink status '+perm.status); await sleep(8000);
 let cart=null;
 for(let attempt=1;attempt<=5;attempt++){
   const cartResp=await req(BASE+'/cart.js',{headers:{'Accept':'application/json'}},4,25000);
   try{cart=JSON.parse(cartResp.text);}catch(e){}
   LOG('cart check '+attempt+' status '+cartResp.status+' items '+(cart?cart.item_count:'?'));
   if(cart&&cart.item_count>0) break;
   if(attempt<5){
     const add=await req(BASE+'/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json','X-Requested-With':'XMLHttpRequest'},body:JSON.stringify({id:68123666153560,quantity:1})},5,30000);
     LOG('add status '+add.status);
     await sleep(12000);
   }
 }
 out.cart={total:cart?cart.total_price:null,currency:cart?cart.currency:null,item_count:cart?cart.item_count:null};
 LOG('cart '+JSON.stringify(out.cart));
 if(!cart||!cart.item_count){ fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task48-rates30.json',JSON.stringify(out,null,1)); LOG('CART EMPTY ABORT'); process.exit(1); }
 for(const t of COUNTRIES){
  await sleep(6500);
  let qs='/cart/shipping_rates.json?shipping_address[country]='+t[0]+'&shipping_address[zip]='+encodeURIComponent(t[1])+'&shipping_address[address1]='+encodeURIComponent(t[2])+'&shipping_address[city]='+encodeURIComponent(t[3]);
  if(t[4]) qs+='&shipping_address[province]='+encodeURIComponent(t[4]);
  const r=await req(BASE+qs,{headers:{'Accept':'application/json'}},5,30000);
  let p=null; try{p=JSON.parse(r.text);}catch(e){}
  const rates=p&&p.shipping_rates?p.shipping_rates:[];
  let verdict='有费率';
  if(r.status===422) verdict='未验证(422)';
  else if(r.status===429||r.status===0) verdict='未验证(429/网络)';
  else if(r.status===200 && rates.length===0) verdict='无费率(200+[])';
  else if(r.status!==200) verdict='未验证('+r.status+')';
  out.results.push({country:t[0],province:t[4],status:r.status,rateCount:rates.length,verdict:verdict,rates:rates.map(x=>({name:x.name,price:x.price,days:x.delivery_days,currency:x.currency})),raw:p?null:r.text.slice(0,200)});
  LOG(t[0]+' status='+r.status+' rates='+rates.length+' '+verdict);
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task48-rates30.json',JSON.stringify(out,null,1));
 }
 LOG('DONE');
})().catch(e=>{LOG('ERR '+e.message);process.exit(1);});
