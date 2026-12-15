const https=require('node:https');
function get(u){return new Promise((res,rej)=>{https.get(u,{headers:{'user-agent':'Mozilla/5.0 ops-readonly'}},r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>res({status:r.statusCode,body:d}))}).on('error',rej)})}
(async()=>{
  const r=await get('https://xhj8pg-ir.myshopify.com/products.json?limit=250');
  const j=JSON.parse(r.body);
  const hits=j.products.filter(p=>/sweatpant|4-pack|4 pack|jogger/i.test(p.title)||/sweatpant/i.test(p.handle));
  for(const p of hits){
    const prices=[...new Set(p.variants.map(v=>v.price))].sort();
    console.log(JSON.stringify({handle:p.handle,id:p.id,title:p.title,variants:p.variants.length,colors:[...new Set(p.variants.map(v=>v.option1))].length,images:p.images.length,prices}));
  }
  console.log('total products:',j.products.length);
})();
