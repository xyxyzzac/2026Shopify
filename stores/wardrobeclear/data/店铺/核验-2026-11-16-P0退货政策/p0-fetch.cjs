const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../../../../..');
const t=JSON.parse(fs.readFileSync(path.join(ROOT,'.tools/secrets/store-token.json'),'utf8'));
const DOMAIN='xhj8pg-ir.myshopify.com', V='2024-10', COPY='190232166633', MAIN='190093623529';
const H={'X-Shopify-Access-Token':t.access_token,'Content-Type':'application/json','User-Agent':'ops-p0/1.0'};
async function asset(theme,key){
  const u=`https://${DOMAIN}/admin/api/${V}/themes/${theme}/assets.json?asset[key]=${encodeURIComponent(key)}&fields=key,value,size,updated_at`;
  const r=await fetch(u,{headers:H}); const txt=await r.text();
  if(!r.ok) throw new Error(`${key} HTTP ${r.status} ${txt.slice(0,200)}`);
  return JSON.parse(txt).asset;
}
(async()=>{
  const mainPj=await asset(MAIN,'templates/product.json');
  const copyPj=await asset(COPY,'templates/product.json');
  fs.writeFileSync('main-product.json',mainPj.value,'utf8');
  fs.writeFileSync('copy-product.json',copyPj.value,'utf8');
  fs.writeFileSync('asset-meta.json',JSON.stringify({main:{key:mainPj.key,size:mainPj.size,updated_at:mainPj.updated_at},copy:{key:copyPj.key,size:copyPj.size,updated_at:copyPj.updated_at}},null,2),'utf8');
  console.log('main product.json size',mainPj.size,'copy size',copyPj.size,'identical:',mainPj.value===copyPj.value);
  // pages list
  const q='{ pages(first:20){ nodes{ id title handle updatedAt } } }';
  const r=await fetch(`https://${DOMAIN}/admin/api/${V}/graphql.json`,{method:'POST',headers:H,body:JSON.stringify({query:q})});
  const j=await r.json();
  if(j.errors){console.log('pages ERR',JSON.stringify(j.errors));}
  else { fs.writeFileSync('pages.json',JSON.stringify(j.data.pages.nodes,null,2),'utf8');
    for(const p of j.data.pages.nodes) console.log('page:',p.handle,'|',p.title); }
})();
