const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const W=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const q='query{ themes(first:30){ nodes { id name role } } }';
(async()=>{
 for(const [label,host,tok] of [['GM','tz10ag-fj.myshopify.com',G],['WC','xhj8pg-ir.myshopify.com',W]]){
  const r=await fetch('https://'+host+'/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok},body:JSON.stringify({query:q})});
  const j=await r.json(); if(j.errors) console.log('ERR '+JSON.stringify(j.errors).slice(0,200));
  const nodes=j.data.themes.nodes; const mains=nodes.filter(n=>n.role==='MAIN'||n.role==='main');
  console.log(label+' total='+nodes.length+' MAINcount='+mains.length+' main='+JSON.stringify(mains.map(m=>m.id.split('/').pop()+' '+m.name)));
  const old=label==='GM'?'189067198552':'190755537129'; const o=nodes.find(n=>n.id.endsWith(old));
  console.log('  oldMAIN '+old+' role='+(o?o.role:'missing'));
 }
})();
