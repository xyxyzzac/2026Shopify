(async()=>{
 for(const u of ['https://glomyx.com/','https://wardrobeclear.com/']){
  const r=await fetch(u+'?cb='+Date.now()); const t=await r.text();
  const grab=(re)=>{const m=t.match(re); return m?m[1]:'none';};
  console.log(u+' status='+r.status+' len='+t.length);
  console.log('   headingWeight='+grab(/--font-heading-weight:\s*([^;]+);/)+' spacingDesktop='+grab(/--spacing-sections-desktop:\s*([^;]+);/)+' bodySize='+grab(/--text-base:\s*([^;]+);/)+' h3='+grab(/--font-h3-size:\s*([^;]+);/));
 }
})();
