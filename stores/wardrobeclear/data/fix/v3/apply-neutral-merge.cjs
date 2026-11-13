
const fs=require('fs');
const TOKEN=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const SHOP='xhj8pg-ir.myshopify.com';const VERSION='2025-07';
const THEME='gid://shopify/OnlineStoreTheme/189961601257';
const beforeDir='stores/wardrobeclear/data/fix/v3/theme-neutral-before/';
const afterDir='stores/wardrobeclear/data/fix/v3/theme-neutral-after/';
const files=[
 ['sections/header-group.json','sections__header-group.json'],
 ['templates/index.json','templates__index.json'],
 ['templates/product.json','templates__product.json'],
 ['templates/cart.json','templates__cart.json'],
 ['templates/product.only_config.json','templates__product.only_config.json'],
];
async function gql(query,variables){
  const r=await fetch('https://'+SHOP+'/admin/api/'+VERSION+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':TOKEN},body:JSON.stringify({query,variables})});
  const t=await r.text();
  if(!r.ok) throw new Error('HTTP '+r.status+' '+t.slice(0,200));
  return JSON.parse(t);
}
const Q='query T($id: ID!, $filenames: [String!]!) { theme(id: $id) { id name role updatedAt files(filenames: $filenames) { nodes { filename size body { __typename ... on OnlineStoreThemeFileBodyText { content } } } userErrors { filename code } } } }';
(async function(){
  // 1) race check against previous fetch
  const chk=await gql(Q,{id:THEME,filenames:files.map(function(f){return f[0];})});
  if(chk.errors) throw new Error('graphql errors '+JSON.stringify(chk.errors).slice(0,300));
  const t=chk.data.theme;
  let match=0, mismatch=[];
  const byName={};
  for(const n of t.files.nodes){byName[n.filename]=n.body&&n.body.content;}
  for(const pair of files){
    const local=fs.readFileSync(beforeDir+pair[1],'utf8');
    if(byName[pair[0]]===local) match++; else mismatch.push(pair[0]);
  }
  console.log('race check: theme',t.name,t.role,'updatedAt',t.updatedAt,'| files match',match+'/'+files.length,'| mismatch',JSON.stringify(mismatch));
  if(mismatch.length){ console.log('ABORT: baseline changed since read'); process.exit(2); }
  // 2) build vars
  const upsertFiles=files.map(function(pair){
    return {filename:pair[0],body:{type:'TEXT',value:fs.readFileSync(afterDir+pair[1],'utf8')}};
  });
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/vars-theme-neutral-upsert.json',JSON.stringify({themeId:THEME,files:upsertFiles},null,1),'utf8');
  const rollbackFiles=files.map(function(pair){
    return {filename:pair[0],body:{type:'TEXT',value:fs.readFileSync(beforeDir+pair[1],'utf8')}};
  });
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/vars-theme-neutral-rollback.json',JSON.stringify({themeId:THEME,files:rollbackFiles},null,1),'utf8');
  // 3) upsert once
  const M='mutation Upsert($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) { themeFilesUpsert(themeId: $themeId, files: $files) { upsertedThemeFiles { filename size } userErrors { filename code message } } }';
  const res=await gql(M,{themeId:THEME,files:upsertFiles});
  const up=res.data.themeFilesUpsert;
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/res-theme-neutral-upsert.json',JSON.stringify(res,null,1),'utf8');
  console.log('upsert userErrors:',JSON.stringify(up.userErrors));
  for(const f of up.upsertedThemeFiles)console.log('  upserted',f.filename,f.size);
  if(up.userErrors&&up.userErrors.length) process.exit(3);
  // 4) refetch verify
  const chk2=await gql(Q,{id:THEME,filenames:files.map(function(f){return f[0];})});
  const t2=chk2.data.theme;
  const byName2={};for(const n of t2.files.nodes){byName2[n.filename]=n.body&&n.body.content;}
  let vmatch=0,vmis=[];
  for(const pair of files){
    const local=fs.readFileSync(afterDir+pair[1],'utf8');
    if(byName2[pair[0]]===local) vmatch++; else vmis.push(pair[0]);
  }
  console.log('post-upsert verify: theme',t2.name,t2.role,'updatedAt',t2.updatedAt,'| match',vmatch+'/'+files.length,'| mismatch',JSON.stringify(vmis));
})();
