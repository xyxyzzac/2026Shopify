(async()=>{
 const urls=[
  'https://glomyx.com/products/brightmas-smart-balcony-lights',
  'https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera'
 ];
 for(const u of urls){
  try{
   const r=await fetch(u+'?cb='+Date.now(),{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'}});
   const t=await r.text();
   console.log(r.status+' len='+t.length+' '+u.split('/products/')[1]+' €29,99='+((t.match(/€29,99/g)||[]).length)+' 30day='+((t.match(/30-day returns/g)||[]).length)+' addcartPrice='+((t.match(/Add to cart - €/g)||[]).length));
  }catch(e){ console.log('ERR '+e.message); }
 }
})();
