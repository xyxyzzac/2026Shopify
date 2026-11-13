const fs=require('fs');
const path=require('path');
const token=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const shop='xhj8pg-ir.myshopify.com';
const version='2025-07';
const themeId='gid://shopify/OnlineStoreTheme/189961601257';
const files=JSON.parse(fs.readFileSync('stores/wardrobeclear/data/fix/v3/theme-copy-allfiles.json','utf8'));
const outDir='stores/wardrobeclear/data/fix/v3/theme-copy-scan';
fs.mkdirSync(outDir,{recursive:true});
// build batches by size<=200KB and <=25 files
const batches=[];let cur=[],curBytes=0;
for(const f of files){
  const sz=Number(f.size||0);
  if(cur.length>=25 || curBytes+sz>200000){batches.push(cur);cur=[];curBytes=0;}
  cur.push(f);curBytes+=sz;
}
if(cur.length)batches.push(cur);
console.log('batches',batches.length,'files',files.length);
const query='query ThemeFiles($id: ID!, $filenames: [String!]!) { theme(id: $id) { id files(filenames: $filenames) { nodes { filename size body { __typename ... on OnlineStoreThemeFileBodyText { content } } } userErrors { filename code } } } }';
(async()=>{
  let saved=0,missing=[];
  for(let i=0;i<batches.length;i++){
    const names=batches[i].map(f=>f.filename);
    const resp=await fetch('https://'+shop+'/admin/api/'+version+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token},body:JSON.stringify({query,variables:{id:themeId,filenames:names}})});
    const txt=await resp.text();
    let j;try{j=JSON.parse(txt)}catch(e){console.log('BATCH',i,'parse fail',txt.slice(0,200));continue;}
    if(j.errors){console.log('BATCH',i,'graphql errors',JSON.stringify(j.errors).slice(0,300));continue;}
    const conn=j.data.theme.files;
    for(const ue of (conn.userErrors||[]))missing.push(ue.filename+':'+ue.code);
    for(const n of conn.nodes){
      const safe=n.filename.replace(/\//g,'__');
      const c=n.body&&n.body.content!=null?n.body.content:'';
      fs.writeFileSync(path.join(outDir,safe),c,'utf8');
      saved++;
    }
    if(i%5===0)console.log('batch',i+1,'/',batches.length,'saved',saved);
  }
  console.log('DONE saved',saved,'missing',missing.length,JSON.stringify(missing.slice(0,10)));
})();
