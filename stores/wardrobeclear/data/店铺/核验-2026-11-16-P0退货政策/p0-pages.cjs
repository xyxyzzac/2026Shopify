const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../../../../..');
const t=JSON.parse(fs.readFileSync(path.join(ROOT,'.tools/secrets/store-token.json'),'utf8'));
const H={'X-Shopify-Access-Token':t.access_token,'Content-Type':'application/json'};
(async()=>{
  const q='{ pages(first:20){ nodes{ handle title body } } }';
  const r=await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json',{method:'POST',headers:H,body:JSON.stringify({query:q})});
  const j=await r.json();
  if(j.errors){console.log('ERR',JSON.stringify(j.errors));process.exit(1)}
  const all={};
  for(const p of j.data.pages.nodes){ all[p.handle]=p.body; }
  fs.writeFileSync('pages-full.json',JSON.stringify(all,null,2),'utf8');
  const rp=all['return-policy']||'';
  const plain=rp.replace(/<[^>]+>/g,' ').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();
  console.log('return-policy 正文字数',rp.length,'去标签',plain.length);
  const m=plain.match(/[^.]*(30|14|15|7|60)\s*(day|days)[^.]*\./gi)||[];
  console.log('含"天数"的句子:');
  for(const s of m) console.log('  -',s.trim().slice(0,220));
  console.log('\n前 600 字:'); console.log(plain.slice(0,600));
})();
