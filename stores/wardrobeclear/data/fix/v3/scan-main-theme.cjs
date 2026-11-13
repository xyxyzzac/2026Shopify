
const fs=require('fs'),crypto=require('crypto');
const TOKEN=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const SHOP='xhj8pg-ir.myshopify.com',VERSION='2025-07';
async function gql(query,variables){
  const r=await fetch('https://'+SHOP+'/admin/api/'+VERSION+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':TOKEN},body:JSON.stringify({query,variables})});
  const t=await r.text(); if(!r.ok) throw new Error('HTTP '+r.status+' '+t.slice(0,200)); return JSON.parse(t);
}
(async function(){
  const th=await gql('query { themes(first: 20) { nodes { id name role updatedAt } } }',{});
  const main=th.data.themes.nodes.find(function(x){return x.role==='MAIN';});
  console.log('MAIN theme:',JSON.stringify(main));
  // list files
  let after=null,all=[];
  while(true){
    const q='query L($id: ID!, $after: String) { theme(id: $id) { files(first: 250, after: $after) { pageInfo { hasNextPage endCursor } nodes { filename size } } } }';
    const r=await gql(q,{id:main.id,after});
    const f=r.data.theme.files; all=all.concat(f.nodes);
    if(!f.pageInfo.hasNextPage)break; after=f.pageInfo.endCursor;
  }
  console.log('MAIN files:',all.length,'total bytes',all.reduce(function(s,f){return s+Number(f.size||0);},0));
  // fetch contents + hashes
  const batches=[];let cur=[],bytes=0;
  for(const f of all){const sz=Number(f.size||0); if(cur.length>=25||bytes+sz>200000){batches.push(cur);cur=[];bytes=0;} cur.push(f);bytes+=sz;}
  if(cur.length)batches.push(cur);
  console.log('batches:',batches.length);
  const Q='query F($id: ID!, $filenames: [String!]!) { theme(id: $id) { files(filenames: $filenames) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } userErrors { filename code } } } }';
  const hashes={};let fetched=0;
  for(let i=0;i<batches.length;i++){
    const names=batches[i].map(function(x){return x.filename;});
    const r=await gql(Q,{id:main.id,filenames:names});
    for(const n of r.data.theme.files.nodes){
      const c=n.body&&n.body.content||'';
      hashes[n.filename]={size:Buffer.byteLength(c,'utf8'),sha256:crypto.createHash('sha256').update(c,'utf8').digest('hex')};
      fetched++;
      if(n.filename==='sections/header-group.json')fs.writeFileSync('stores/wardrobeclear/data/fix/v3/main-header-group.json',c,'utf8');
      if(n.filename==='sections/footer-group.json')fs.writeFileSync('stores/wardrobeclear/data/fix/v3/main-footer-group.json',c,'utf8');
    }
    if(i%5===0)console.log(' batch',i+1,'/',batches.length,'fetched',fetched);
  }
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/main-files-hashes.json',JSON.stringify({theme:main,files:hashes},null,1),'utf8');
  console.log('DONE fetched',fetched,'files; hashes saved');
})();
