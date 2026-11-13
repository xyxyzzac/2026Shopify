
const fs=require('fs'),crypto=require('crypto');
const TOKEN=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const SHOP='xhj8pg-ir.myshopify.com',VERSION='2025-07';
const MAIN='gid://shopify/OnlineStoreTheme/190024319209';
const NEW='gid://shopify/OnlineStoreTheme/190029922537';
const base='stores/wardrobeclear/data/fix/v3/';
async function gql(query,variables){
  const r=await fetch('https://'+SHOP+'/admin/api/'+VERSION+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':TOKEN},body:JSON.stringify({query,variables})});
  const t=await r.text(); if(!r.ok) throw new Error('HTTP '+r.status+' '+t.slice(0,300)); return JSON.parse(t);
}
async function snapshot(themeId,tag){
  let after=null,all=[];
  while(true){
    const q='query L($id: ID!, $after: String) { theme(id: $id) { files(first: 250, after: $after) { pageInfo { hasNextPage endCursor } nodes { filename size } } } }';
    const r=await gql(q,{id:themeId,after});
    const f=r.data.theme.files;all=all.concat(f.nodes);
    if(!f.pageInfo.hasNextPage)break;after=f.pageInfo.endCursor;
  }
  const batches=[];let cur=[],bytes=0;
  for(const f of all){const sz=Number(f.size||0); if(cur.length>=25||bytes+sz>200000){batches.push(cur);cur=[];bytes=0;}cur.push(f);bytes+=sz;}
  if(cur.length)batches.push(cur);
  const Q='query F($id: ID!, $filenames: [String!]!) { theme(id: $id) { files(filenames: $filenames) { nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }';
  const hashes={},contents={};
  for(let i=0;i<batches.length;i++){
    const names=batches[i].map(function(x){return x.filename;});
    const r=await gql(Q,{id:themeId,filenames:names});
    for(const n of r.data.theme.files.nodes){
      const c=n.body&&n.body.content||'';
      hashes[n.filename]={size:Buffer.byteLength(c,'utf8'),sha256:crypto.createHash('sha256').update(c,'utf8').digest('hex')};
      if(n.filename==='sections/footer-group.json')contents['footer-group']=c;
    }
  }
  fs.writeFileSync(base+tag+'-files-hashes.json',JSON.stringify({themeId:themeId,files:hashes},null,1),'utf8');
  console.log(tag,'files',all.length);
  return {hashes,contents};
}
(async function(){
  const a=await snapshot(MAIN,'copyright-main');
  const b=await snapshot(NEW,'copyright-new');
  const mn=Object.keys(a.hashes),nn=Object.keys(b.hashes);
  const onlyMain=mn.filter(function(n){return !b.hashes[n];});
  const onlyNew=nn.filter(function(n){return !a.hashes[n];});
  const common=mn.filter(function(n){return b.hashes[n];});
  const same=[],diff=[];
  for(const n of common){if(a.hashes[n].sha256===b.hashes[n].sha256)same.push(n);else diff.push({filename:n,main:a.hashes[n],now:b.hashes[n]});}
  const result={mainTheme:MAIN,newTheme:NEW,totalMain:mn.length,totalNew:nn.length,common:common.length,identical:same.length,differing:diff,onlyInMain:onlyMain,onlyInNew:onlyNew};
  fs.writeFileSync(base+'copyright-compare.json',JSON.stringify(result,null,1),'utf8');
  console.log('\nCOMPARISON: MAIN',mn.length,'| NEW',nn.length,'| common',common.length,'| identical',same.length,'| differing',diff.length);
  for(const d of diff)console.log(' DIFF',d.filename,'| MAIN',d.main.size,d.main.sha256.slice(0,12),'| NEW',d.now.size,d.now.sha256.slice(0,12));
  console.log('onlyMain',JSON.stringify(onlyMain),'onlyNew',JSON.stringify(onlyNew));
  if(a.contents['footer-group'])fs.writeFileSync(base+'copyright-main-footer-group.json',a.contents['footer-group'],'utf8');
  if(b.contents['footer-group'])fs.writeFileSync(base+'copyright-new-footer-group.json',b.contents['footer-group'],'utf8');
})();
