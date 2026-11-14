
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36";
(async()=>{
 try{
  const r=await fetch("https://wardrobeclear.com/products.json?limit=250&cb="+Date.now(),{headers:{"User-Agent":UA,"Accept":"application/json"}});
  console.log("status="+r.status+" ct="+r.headers.get("content-type"));
  const t=await r.text();
  console.log("bytes="+t.length);
  if(r.status===200 && t.trim().startsWith("{")){
    const j=JSON.parse(t);
    const ps=j.products||[];
    console.log("products="+ps.length);
    const prices=[];
    for(const p of ps){
      const vs=(p.variants||[]).map(v=>parseFloat(v.price)).filter(x=>Number.isFinite(x));
      if(vs.length){ prices.push({title:p.title.slice(0,60), min:Math.min(...vs), max:Math.max(...vs), variants:vs.length}); }
    }
    const mins=prices.map(x=>x.min).sort((a,b)=>a-b);
    const sum=mins.reduce((a,b)=>a+b,0);
    console.log("variantCount="+prices.reduce((a,b)=>a+b.variants,0));
    console.log("minPrice="+mins[0]+" maxPrice="+mins[mins.length-1]+" avgMinPrice="+(sum/mins.length).toFixed(2));
    const med=mins[Math.floor(mins.length/2)];
    console.log("medianMinPrice="+med);
    console.log("below30="+mins.filter(x=>x<30).length+" of "+mins.length);
    console.log("below30_share="+(100*mins.filter(x=>x<30).length/mins.length).toFixed(1)+"%");
    // effective AOV proxy: price + 6.99 if <30
    const aov=mins.map(x=>x<30? x+6.99 : x);
    console.log("AOVproxy_avg="+(aov.reduce((a,b)=>a+b,0)/aov.length).toFixed(2));
    console.log("AOVproxy_median="+[...aov].sort((a,b)=>a-b)[Math.floor(aov.length/2)].toFixed(2));
    console.log("sample="+JSON.stringify(mins.slice(0,10)));
  } else { console.log("body head: "+t.slice(0,200)); }
 }catch(e){console.log("ERR "+e.message);}
})();
