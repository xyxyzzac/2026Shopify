(async()=>{
 const u='https://glomyx.com/cdn/shop/t/16/assets/hdt-product-card.scss.css?v=73162948398100541141795864608';
 const r=await fetch(u); const t=await r.text();
 console.log('GM status='+r.status+' len='+t.length+' title14='+t.includes('1.4rem')+' price16='+t.includes('1.6rem')+' hairline='+t.includes('#EEEEEE')+' START='+t.includes('B-CLASS'));
 // WC
 const h=await fetch('https://wardrobeclear.com/?cb='+Date.now()); const html=await h.text();
 const m=html.match(/hdt-product-card\.scss\.css\?v=(\d+)/);
 console.log('WC homepage status='+h.status+' len='+html.length+' cssVer='+(m?m[1]:'none'));
 if(m){ const w=await fetch('https://wardrobeclear.com/cdn/shop/t/'+ (html.match(/\/cdn\/shop\/t\/(\d+)\/assets\/hdt-product-card/)?.[1]||'16') +'/assets/hdt-product-card.scss.css?v='+m[1]);
  const wt=await w.text(); console.log('WC css status='+w.status+' len='+wt.length+' title14='+wt.includes('1.4rem')+' price16='+wt.includes('1.6rem')); }
})();
