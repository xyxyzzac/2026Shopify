
const fs=require('fs'),crypto=require('crypto');
const TOKEN=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const SHOP='xhj8pg-ir.myshopify.com',VERSION='2025-07';
const NEW='gid://shopify/OnlineStoreTheme/190024319209';
const base='stores/wardrobeclear/data/fix/v3/';
async function gql(query,variables){
  const r=await fetch('https://'+SHOP+'/admin/api/'+VERSION+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':TOKEN},body:JSON.stringify({query,variables})});
  const t=await r.text(); if(!r.ok) throw new Error('HTTP '+r.status+' '+t.slice(0,300)); return JSON.parse(t);
}
(async function(){
  const mainData=JSON.parse(fs.readFileSync(base+'main-files-hashes.json','utf8'));
  const mainHashes=mainData.files;
  // list new theme files
  let after=null,all=[];
  while(true){
    const q='query L($id: ID!, $after: String) { theme(id: $id) { files(first: 250, after: $after) { pageInfo { hasNextPage endCursor } nodes { filename size } } } }';
    const r=await gql(q,{id:NEW,after});
    const f=r.data.theme.files; all=all.concat(f.nodes);
    if(!f.pageInfo.hasNextPage)break; after=f.pageInfo.endCursor;
  }
  console.log('new theme files:',all.length,'(MAIN',Object.keys(mainHashes).length,')');
  // batch fetch contents + hashes
  const batches=[];let cur=[],bytes=0;
  for(const f of all){const sz=Number(f.size||0); if(cur.length>=25||bytes+sz>200000){batches.push(cur);cur=[];bytes=0;} cur.push(f);bytes+=sz;}
  if(cur.length)batches.push(cur);
  const Q='query F($id: ID!, $filenames: [String!]!) { theme(id: $id) { files(filenames: $filenames) { nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }';
  const hashes={};
  for(let i=0;i<batches.length;i++){
    const names=batches[i].map(function(x){return x.filename;});
    const r=await gql(Q,{id:NEW,filenames:names});
    for(const n of r.data.theme.files.nodes){
      const c=n.body&&n.body.content||'';
      hashes[n.filename]={size:Buffer.byteLength(c,'utf8'),sha256:crypto.createHash('sha256').update(c,'utf8').digest('hex')};
    }
    if(i%5===0)console.log(' batch',i+1,'/',batches.length);
  }
  fs.writeFileSync(base+'selector-only-files-hashes.json',JSON.stringify(hashes,null,1),'utf8');
  // compare
  const mainNames=Object.keys(mainHashes),newNames=Object.keys(hashes);
  const onlyMain=mainNames.filter(function(n){return !hashes[n];});
  const onlyNew=newNames.filter(function(n){return !mainHashes[n];});
  const common=mainNames.filter(function(n){return hashes[n];});
  const same=[],diff=[];
  for(const n of common){
    if(mainHashes[n].sha256===hashes[n].sha256) same.push(n); else diff.push({filename:n,main:mainHashes[n],now:hashes[n]});
  }
  const result={mainTheme:mainData.theme,newThemeId:NEW,totalMain:mainNames.length,totalNew:newNames.length,common:common.length,identical:same.length,differing:diff,onlyInMain:onlyMain,onlyInNew:onlyNew};
  fs.writeFileSync(base+'selector-only-compare.json',JSON.stringify(result,null,1),'utf8');
  console.log('\nCOMPARISON');
  console.log(' MAIN files',mainNames.length,'| new files',newNames.length,'| common',common.length);
  console.log(' identical content:',same.length,'/',common.length);
  console.log(' differing:',diff.length);
  for(const d of diff)console.log('   DIFF',d.filename,'| MAIN',d.main.size,'B',d.main.sha256.slice(0,12),'| NEW',d.now.size,'B',d.now.sha256.slice(0,12));
  console.log(' only in MAIN:',JSON.stringify(onlyMain),'| only in NEW:',JSON.stringify(onlyNew));
})();
