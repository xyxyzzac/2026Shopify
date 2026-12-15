const fs=require('fs');
const j=JSON.parse(fs.readFileSync('p0-now-product.json','utf8'));
const hits=[];
function walk(node,p){
  if(!node||typeof node!=='object')return;
  for(const [k,v] of Object.entries(node)){
    const np=p?p+'.'+k:k;
    if(k==='delivery_return_jwgTaG'||k==='product_delivery_return_YGMXYQ') hits.push(np);
    if(v&&typeof v==='object') walk(v,np);
  }
}
walk(j,'');
console.log('命中路径:'); for(const h of hits) console.log('  '+h);
// 打印命中节点的 settings
for(const h of hits){
  const parts=h.split('.');
  let cur=j; for(const p of parts) cur=cur[p];
  console.log('\n'+h+' = '+JSON.stringify(cur&&cur.settings,null,1).slice(0,600));
}
