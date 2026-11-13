
const fs=require('fs'),crypto=require('crypto');
const TOKEN=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const SHOP='xhj8pg-ir.myshopify.com',VERSION='2025-07';
const MAIN='gid://shopify/OnlineStoreTheme/190024319209';
async function gql(query,variables){
  const r=await fetch('https://'+SHOP+'/admin/api/'+VERSION+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':TOKEN},body:JSON.stringify({query,variables})});
  const t=await r.text(); if(!r.ok) throw new Error('HTTP '+r.status+' '+t.slice(0,300)); return JSON.parse(t);
}
(async function(){
  // duplicate MAIN
  const M='mutation Dup($id: ID!, $name: String) { themeDuplicate(id: $id, name: $name) { newTheme { id name role updatedAt } userErrors { field message code } } }';
  const d=await gql(M,{id:MAIN,name:'copyright-2026-11-10'});
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/res-theme-duplicate-copyright.json',JSON.stringify(d,null,1),'utf8');
  const nt=d.data.themeDuplicate.newTheme;
  console.log('duplicated:',JSON.stringify(nt),'userErrors',JSON.stringify(d.data.themeDuplicate.userErrors));
  if(d.data.themeDuplicate.userErrors.length) process.exit(2);
  const NEW=nt.id;
  // fetch new copy footer-group (should equal MAIN)
  const QF='query F($id: ID!, $filenames: [String!]!) { theme(id: $id) { files(filenames: $filenames) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } userErrors { filename code } } } }';
  const cur=await gql(QF,{id:NEW,filenames:['sections/footer-group.json']});
  const curTxt=cur.data.theme.files.nodes[0].body.content;
  // build modified footer-group via exact string replace
  const oldLine='"text_copR": "© [year] <span class=\\"\\">wardrobeclear</span>. All rights reserved.",';
  const newLine='"text_copR": "<span class=\\"hdt-s-text2 hdt-text-xs\\" style=\\"display:block;line-height:1.6;\\">© 2026 WardrobeClear. Powered by Shopify</span>",';
  if(curTxt.indexOf(oldLine)<0) throw new Error('text_copR line not found');
  const newTxt=curTxt.replace(oldLine,newLine);
  // validate JSON
  const i=newTxt.indexOf('*/'); JSON.parse(newTxt.slice(newTxt.indexOf('{',i)));
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/copyright-before-footer-group.json',curTxt,'utf8');
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/copyright-after-footer-group.json',newTxt,'utf8');
  console.log('footer text_copR replaced; chars',curTxt.length,'->',newTxt.length);
  // upsert 1 file
  const files=[{filename:'sections/footer-group.json',body:{type:'TEXT',value:newTxt}}];
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/vars-copyright-upsert.json',JSON.stringify({themeId:NEW,files},null,1),'utf8');
  const U='mutation U($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) { themeFilesUpsert(themeId: $themeId, files: $files) { upsertedThemeFiles { filename size } userErrors { filename code message } } }';
  const up=await gql(U,{themeId:NEW,files});
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/res-copyright-upsert.json',JSON.stringify(up,null,1),'utf8');
  console.log('upsert userErrors:',JSON.stringify(up.data.themeFilesUpsert.userErrors),'files:',JSON.stringify(up.data.themeFilesUpsert.upsertedThemeFiles));
  // verify
  const cur2=await gql(QF,{id:NEW,filenames:['sections/footer-group.json']});
  const got=cur2.data.theme.files.nodes[0].body.content;
  console.log('verify footer equals local:',got===newTxt);
  // save new theme info
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/copyright-new-theme.json',JSON.stringify(nt,null,1),'utf8');
  console.log('NEW_THEME_ID='+NEW);
})();
