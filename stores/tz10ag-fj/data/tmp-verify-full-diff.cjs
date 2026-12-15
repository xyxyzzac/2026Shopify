const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const W=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const q='query($id:ID!,$after:String){ node(id:$id){ ... on OnlineStoreTheme { id role files(first:250, after:$after){ pageInfo{hasNextPage endCursor} nodes { filename size checksumMd5 } } } } }';
async function list(host,tok,id){
 let all=[],after=null;
 for(let i=0;i<8;i++){
  const r=await fetch('https://'+host+'/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok},body:JSON.stringify({query:q,variables:{id:'gid://shopify/OnlineStoreTheme/'+id,after}})});
  const j=await r.json(); if(j.errors){ console.log('ERR '+JSON.stringify(j.errors).slice(0,200)); break; }
  const f=j.data.node.files; all=all.concat(f.nodes);
  if(!f.pageInfo.hasNextPage) break; after=f.pageInfo.endCursor;
 }
 return all;
}
function diff(a,b){
 const mapA=new Map(a.map(x=>[x.filename,x])), mapB=new Map(b.map(x=>[x.filename,x]));
 const onlyA=[...mapA.keys()].filter(k=>!mapB.has(k));
 const onlyB=[...mapB.keys()].filter(k=>!mapA.has(k));
 const chg=[...mapA.keys()].filter(k=>mapB.has(k)&&(mapA.get(k).checksumMd5!==mapB.get(k).checksumMd5||mapA.get(k).size!==mapB.get(k).size));
 return {a:a.length,b:b.length,onlyA,onlyB,chg};
}
(async()=>{
 const gmMain=await list('tz10ag-fj.myshopify.com',G,'189067198552');
 const gmRed=await list('tz10ag-fj.myshopify.com',G,'189088039000');
 const wcMain=await list('xhj8pg-ir.myshopify.com',W,'190755537129');
 const wcRed=await list('xhj8pg-ir.myshopify.com',W,'190777622761');
 for(const [label,x] of [['GM(MAIN vs RED)',diff(gmMain,gmRed)],['WC(MAIN vs RED)',diff(wcMain,wcRed)]]){
  console.log(label+' main='+x.a+' copy='+x.b+' onlyMain='+JSON.stringify(x.onlyA)+' onlyCopy='+JSON.stringify(x.onlyB));
  console.log('  changed('+x.chg.length+'): '+x.chg.join(', '));
  const empty=x.chg.length; 
 }
 const zero=(arr)=>arr.filter(f=>f.size===0).map(f=>f.filename);
 console.log('zero-size MAIN='+JSON.stringify(zero(gmMain))+' COPY='+JSON.stringify(zero(gmRed)));
})();
