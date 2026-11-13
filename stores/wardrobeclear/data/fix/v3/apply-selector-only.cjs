
const fs=require('fs'),crypto=require('crypto');
const TOKEN=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const SHOP='xhj8pg-ir.myshopify.com',VERSION='2025-07';
const MAIN='gid://shopify/OnlineStoreTheme/189955801321';
const NEW='gid://shopify/OnlineStoreTheme/190024319209';
const base='stores/wardrobeclear/data/fix/v3/';
async function gql(query,variables){
  const r=await fetch('https://'+SHOP+'/admin/api/'+VERSION+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':TOKEN},body:JSON.stringify({query,variables})});
  const t=await r.text(); if(!r.ok) throw new Error('HTTP '+r.status+' '+t.slice(0,300)); return JSON.parse(t);
}
const QF='query F($id: ID!, $filenames: [String!]!) { theme(id: $id) { id name role updatedAt files(filenames: $filenames) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } userErrors { filename code } } } }';
(async function(){
  const names=['sections/header-group.json','sections/footer-group.json'];
  // race check new theme copied files equal MAIN
  const chk=await gql(QF,{id:NEW,filenames:names});
  const t0=chk.data.theme;
  console.log('new theme before:',t0.name,t0.role,t0.updatedAt);
  const mainH=fs.readFileSync(base+'main-header-group.json','utf8');
  const mainF=fs.readFileSync(base+'main-footer-group.json','utf8');
  for(const n of t0.files.nodes){
    const expect=n.filename.endsWith('header-group.json')?mainH:mainF;
    console.log('  copied',n.filename,'equals MAIN:',n.body.content===expect);
  }
  // upsert 2 files
  const files=[
    {filename:'sections/header-group.json',body:{type:'TEXT',value:fs.readFileSync(base+'selector-only-after/sections__header-group.json','utf8')}},
    {filename:'sections/footer-group.json',body:{type:'TEXT',value:fs.readFileSync(base+'selector-only-after/sections__footer-group.json','utf8')}},
  ];
  fs.writeFileSync(base+'vars-selector-only-upsert.json',JSON.stringify({themeId:NEW,files},null,1),'utf8');
  const M='mutation U($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) { themeFilesUpsert(themeId: $themeId, files: $files) { upsertedThemeFiles { filename size } userErrors { filename code message } } }';
  const up=await gql(M,{themeId:NEW,files});
  fs.writeFileSync(base+'res-selector-only-upsert.json',JSON.stringify(up,null,1),'utf8');
  console.log('upsert userErrors:',JSON.stringify(up.data.themeFilesUpsert.userErrors));
  for(const x of up.data.themeFilesUpsert.upsertedThemeFiles)console.log('  upserted',x.filename,x.size);
  // verify 2 files
  const chk2=await gql(QF,{id:NEW,filenames:names});
  for(const n of chk2.data.theme.files.nodes){
    const local=fs.readFileSync(base+'selector-only-after/'+(n.filename.indexOf('header-group')>=0?'sections__header-group.json':'sections__footer-group.json'),'utf8');
    console.log('  verify',n.filename,'equals local:',n.body.content===local);
  }
  console.log('new theme after:',chk2.data.theme.name,chk2.data.theme.role,chk2.data.theme.updatedAt);
})();
