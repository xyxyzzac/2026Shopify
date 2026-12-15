(async()=>{
 for(const u of ['https://glomyx.com/products/glomyx-motor-scent?variant=68351468863576&cb='+Date.now(),'https://tz10ag-fj.myshopify.com/products/glomyx-motor-scent?cb='+Date.now()]){
  try{
   const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36','Accept':'text/html','Cache-Control':'no-cache'}});
   const t=await r.text();
   const has=(s)=>t.includes(s);
   console.log(u.split('?')[0]+' status='+r.status+' len='+t.length
    +' eur2999='+has('29,99')+' cmp9990='+has('99,90')
    +' trust='+has('Built For Car Lovers')+' faq='+has('Frequently Asked Questions')
    +' addcart='+has('Add to cart')+' hljssy='+has('hljssy'));
  }catch(e){ console.log(u.split('?')[0]+' ERR '+e.message); }
 }
})();
