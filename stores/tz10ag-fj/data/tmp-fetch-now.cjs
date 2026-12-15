(async()=>{
for(const u of ['https://glomyx.com/products/brightmas-smart-balcony-lights?cb='+Date.now(),'https://glomyx.com/products/christmas?cb='+Date.now()]){
 try{const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36','Accept-Language':'en-US,en;q=0.9'}});
 const t=await r.text(); console.log(u.slice(0,60),'status',r.status,'len',t.length,'48h',(t.match(/Ships within 48 hours/g)||[]).length,'30day',(t.match(/30-day returns/g)||[]).length,'title',(t.match(/<title>([^<]*)/)||[])[1]);}
 catch(e){console.log(u.slice(0,60),'ERR',e.message)}
}})();
