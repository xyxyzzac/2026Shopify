const BASE='https://wardrobeclear.com';const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));const jar={};
function absorb(res){let l=[];if(typeof res.headers.getSetCookie==='function')l=res.headers.getSetCookie();else{const raw=res.headers.get('set-cookie');if(raw)l=raw.split(/,(?=\s*[^;=]+=)/);}for(const c of l){const kv=c.split(';')[0];const i=kv.indexOf('=');if(i>0)jar[kv.slice(0,i).trim()]=kv.slice(i+1).trim();}}
async function req(url,opts={}){const h=Object.assign({'User-Agent':UA,'Accept-Language':'en-US,en;q=0.9'},opts.headers||{});if(Object.keys(jar).length)h.Cookie=Object.entries(jar).map(([k,v])=>k+'='+v).join('; ');const r=await fetch(url,Object.assign({},opts,{headers:h,redirect:'manual'}));absorb(r);const t=await r.text();return{status:r.status,text:t};}
(async()=>{
 const v=67879803814121; // 25.60 sweatpants
 await req(BASE+'/cart/clear.js',{method:'POST',headers:{Accept:'application/json'}});await sleep(3000);
 await req(BASE+'/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({items:[{id:v,quantity:1}]})});await sleep(3000);
 const cases=[['United States','California','90001'],['Canada','Ontario','M5V2T6'],['United Kingdom','','SW1A1AA'],['Singapore','','018989'],['Germany','','10115']];
 for(const [c,p,z] of cases){
  const u=BASE+'/cart/shipping_rates.json?shipping_address[country]='+encodeURIComponent(c)+(p?'&shipping_address[province]='+encodeURIComponent(p):'')+'&shipping_address[zip]='+encodeURIComponent(z);
  const r=await req(u,{headers:{Accept:'application/json'}});
  let j=null;try{j=JSON.parse(r.text);}catch(e){}
  console.log(c,p,z,'status',r.status,j?JSON.stringify((j.shipping_rates||[]).map(x=>x.name+' '+x.price+' '+x.currency+' days='+JSON.stringify(x.delivery_days))):JSON.stringify(r.text.slice(0,120)));
  await sleep(6000);
 }
})();
