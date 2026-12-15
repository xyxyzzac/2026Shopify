(async()=>{
 for(const u of ['https://tz10ag-fj.myshopify.com/','https://glomyx.com/']){
  try{
   const r=await fetch(u+'?cb='+Date.now(),{headers:{'Cache-Control':'no-cache','User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}});
   const t=await r.text();
   const css=[...t.matchAll(/href="([^"]*\.css[^"]*)"/g)].map(m=>m[1]).slice(0,12);
   console.log(u+' status='+r.status+' len='+t.length);
   css.forEach(c=>console.log('   '+c.replace(/^\/\//,'https://')));
  }catch(e){ console.log('ERR '+u+' '+e.message); }
 }
})();
