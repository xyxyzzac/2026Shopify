
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36";
(async()=>{
 const r=await fetch("https://wardrobeclear.com/products.json?limit=250&cb="+Date.now(),{headers:{"User-Agent":UA,"Accept":"application/json"}});
 console.log("status="+r.status);
 const j=await r.json();
 const p=(j.products||[]).find(x=>String(x.id)==="15454997283049");
 if(!p){ console.log("product 15454997283049 NOT FOUND in products.json; ids sample="+JSON.stringify((j.products||[]).slice(0,3).map(x=>x.id))); return; }
 console.log("product: "+p.title);
 console.log("handle: "+p.handle);
 console.log("type="+p.product_type+" vendor="+p.vendor+" tags="+JSON.stringify(p.tags));
 const vs=p.variants.map(v=>({t:v.title,price:v.price,sku:v.sku,avail:v.available}));
 console.log("variants="+vs.length);
 console.log(JSON.stringify(vs.slice(0,12),null,1));
 const prices=[...new Set(p.variants.map(v=>v.price))].sort();
 console.log("distinct prices="+JSON.stringify(prices));
 console.log("has 25.60? "+p.variants.some(v=>v.price==="25.60"));
 const match=p.variants.find(v=>v.price==="25.60");
 console.log("one variant at 25.60: "+JSON.stringify(match));
 // check variant title containing XXS
 const xxs=p.variants.filter(v=>/XXS/.test(v.title));
 console.log("XXS variants: "+JSON.stringify(xxs));
})().catch(e=>console.log("ERR "+e.message));
