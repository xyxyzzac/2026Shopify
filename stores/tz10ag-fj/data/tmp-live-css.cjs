(async()=>{
 const urls=[
  'https://tz10ag-fj.myshopify.com/cdn/shop/t/189088039000/assets/hdt-product-card.scss.css',
  'https://wardrobeclear.com/cdn/shop/t/190777622761/assets/hdt-product-card.scss.css'
 ];
 for(const u of urls){
  try{
   const r=await fetch(u,{headers:{'Cache-Control':'no-cache','User-Agent':'Mozilla/5.0'}});
   const t=await r.text();
   console.log(r.status+' len='+t.length+' '+u.split('/t/')[1].slice(0,20)+' rules='+((t.match(/\.hdt-card-product/g)||[]).length)+' title14='+t.includes('1.4rem')+' START='+t.includes('B-CLASS 2026-11-28 START'));
  }catch(e){ console.log('ERR '+u+' '+e.message); }
 }
})();
