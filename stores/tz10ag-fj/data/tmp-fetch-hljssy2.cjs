(async()=>{
 const target='https://hljssy.com/products/hljssy%E2%84%A2humidifier';
 const tries=[
  ['jina','https://r.jina.ai/'+target],
  ['direct-ua','https://hljssy.com/products/hljssy%E2%84%A2humidifier?x=1']
 ];
 for(const [label,u] of tries){
  try{
   const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36','Accept':'text/html,application/xhtml+xml','Accept-Language':'en-US,en;q=0.9'}});
   const t=await r.text();
   console.log(label+' status='+r.status+' len='+t.length+' humid='+/humidifier/i.test(t)+' first80='+JSON.stringify(t.slice(0,80)));
  }catch(e){ console.log(label+' ERR '+e.message); }
 }
})();
