const fs=require('fs'), path=require('path');
const STORE='tz10ag-fj.myshopify.com', API='2025-07';
const token=JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const THEMES={ main:'gid://shopify/OnlineStoreTheme/188122333272', copy:'gid://shopify/OnlineStoreTheme/188211855448' };
async function gql(q,v){const r=await fetch('https://'+STORE+'/admin/api/'+API+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token},body:JSON.stringify({query:q,variables:v})});const j=JSON.parse(await r.text());if(j.errors)throw new Error(JSON.stringify(j.errors).slice(0,400));return j.data;}
const Q='query($id: ID!, $after: String){ theme(id: $id){ id name role files(first: 250, after: $after){ nodes { filename size updatedAt body { __typename ... on OnlineStoreThemeFileBodyText { content } } } pageInfo { hasNextPage endCursor } } } }';
(async()=>{
  for (const [key,id] of Object.entries(THEMES)) {
    const outDir='stores/tz10ag-fj/data/theme/'+key+'-2026-11-10';
    fs.mkdirSync(outDir,{recursive:true});
    let after=null, all=[], meta=null;
    do { const d=await gql(Q,{id,after}); meta=d.theme; const c=d.theme.files; for(const f of c.nodes){ const content=f.body&&f.body.content!=null?f.body.content:null; all.push({filename:f.filename,size:Number(f.size),content}); if(content!=null) fs.writeFileSync(path.join(outDir, f.filename.replace(/[\/\\]/g,'__')), content,'utf8'); } after=c.pageInfo.hasNextPage?c.pageInfo.endCursor:null; } while(after);
    fs.writeFileSync('stores/tz10ag-fj/data/theme/'+key+'-manifest-2026-11-10.json', JSON.stringify({theme:meta.id,name:meta.name,role:meta.role,files:all.length,text:all.filter(x=>x.content!=null).length},null,1));
    // 全量扫描 Bdzuml
    const hits=[];
    for (const f of all) { if (f.content==null) continue; const re=/bdzuml/gi; let m; while((m=re.exec(f.content))!==null) { const start=Math.max(0,m.index-80); hits.push({file:f.filename, index:m.index, context:f.content.slice(start, m.index+40).replace(/\s+/g,' ')}); if(hits.length>400) break; } }
    fs.writeFileSync('stores/tz10ag-fj/data/theme/'+key+'-bdzuml-hits-2026-11-10.json', JSON.stringify(hits,null,1));
    console.log(key+' theme='+meta.id+' role='+meta.role+' files='+all.length+' BdzumlHits='+hits.length+' filesWithHits='+JSON.stringify([...new Set(hits.map(h=>h.file))]));
    for (const h of hits.slice(0,40)) console.log('  '+h.file+' @'+h.index+': '+h.context.slice(0,160));
  }
})().catch(e=>{console.error('ERR '+e.message);process.exit(1);});
