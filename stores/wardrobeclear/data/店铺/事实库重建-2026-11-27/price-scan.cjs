const https=require('node:https');const fs=require('node:fs');
function get(u){return new Promise((res,rej)=>{https.get(u,{headers:{'user-agent':'Mozilla/5.0 ops-readonly'}},r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>res({status:r.statusCode,body:d}))}).on('error',rej)})}
(async()=>{
  const all=[];
  for(let page=1;page<=3;page++){
    const r=await get(`https://xhj8pg-ir.myshopify.com/products.json?limit=250&page=${page}`);
    const j=JSON.parse(r.body); if(!j.products.length)break; all.push(...j.products);
  }
  const want=['9.90','14.99','19.99','25.60'];
  console.log('products:',all.length);
  const rows=[];
  for(const p of all){
    const ps=[...new Set(p.variants.map(v=>v.price))].sort();
    const hit=ps.filter(x=>want.includes(x));
    if(hit.length) rows.push({handle:p.handle,prices:ps,hit});
  }
  rows.sort((a,b)=>b.hit.length-a.hit.length);
  for(const r of rows.slice(0,12)) console.log(JSON.stringify(r));
  // 专门看 9.90 / 25.60 有没有出现在任何商品
  for(const w of want){
    const owners=all.filter(p=>p.variants.some(v=>v.price===w)).map(p=>p.handle);
    console.log(`price ${w}: ${owners.length} products`, owners.slice(0,3).join(' | '));
  }
})();
