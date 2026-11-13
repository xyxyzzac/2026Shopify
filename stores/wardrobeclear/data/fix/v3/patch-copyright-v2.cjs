
const fs=require('fs'),crypto=require('crypto');
const TOKEN=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const SHOP='xhj8pg-ir.myshopify.com',VERSION='2025-07';
const NEW='gid://shopify/OnlineStoreTheme/190029922537';
const base='stores/wardrobeclear/data/fix/v3/';
async function gql(query,variables){
  const r=await fetch('https://'+SHOP+'/admin/api/'+VERSION+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':TOKEN},body:JSON.stringify({query,variables})});
  const t=await r.text(); if(!r.ok) throw new Error('HTTP '+r.status+' '+t.slice(0,300)); return JSON.parse(t);
}
const QF='query F($id: ID!, $filenames: [String!]!) { theme(id: $id) { id name role updatedAt files(filenames: $filenames) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } userErrors { filename code } } } }';
(async function(){
  const cur=await gql(QF,{id:NEW,filenames:['sections/footer-group.json']});
  const th=cur.data.theme;
  const curTxt=th.files.nodes[0].body.content;
  console.log('copy:',th.name,th.role,th.updatedAt,'| footer chars',curTxt.length);
  const oldSpan='<span class=\\"hdt-s-text2 hdt-text-xs\\" style=\\"display:block;line-height:1.6;\\">© 2026 WardrobeClear. Powered by Shopify</span>';
  const newSpan='<span class=\\"hdt-s-text2 hdt-text-xs\\" style=\\"display:block;line-height:1.6;white-space:nowrap;font-size:clamp(9px,2.55vw,12px);\\">© 2026 WardrobeClear. All rights reserved. Powered by Shopify</span>';
  if(curTxt.indexOf(oldSpan)<0) throw new Error('old copyright span not found');
  const newTxt=curTxt.replace(oldSpan,newSpan);
  const i=newTxt.indexOf('*/'); JSON.parse(newTxt.slice(newTxt.indexOf('{',i)));
  fs.writeFileSync(base+'copyright-v2-before-footer-group.json',curTxt,'utf8');
  fs.writeFileSync(base+'copyright-v2-after-footer-group.json',newTxt,'utf8');
  console.log('patched chars',curTxt.length,'->',newTxt.length);
  const files=[{filename:'sections/footer-group.json',body:{type:'TEXT',value:newTxt}}];
  fs.writeFileSync(base+'vars-copyright-v2-upsert.json',JSON.stringify({themeId:NEW,files},null,1),'utf8');
  const U='mutation U($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) { themeFilesUpsert(themeId: $themeId, files: $files) { upsertedThemeFiles { filename size } userErrors { filename code message } } }';
  const up=await gql(U,{themeId:NEW,files});
  fs.writeFileSync(base+'res-copyright-v2-upsert.json',JSON.stringify(up,null,1),'utf8');
  console.log('upsert userErrors:',JSON.stringify(up.data.themeFilesUpsert.userErrors),'upserted:',JSON.stringify(up.data.themeFilesUpsert.upsertedThemeFiles));
  const chk=await gql(QF,{id:NEW,filenames:['sections/footer-group.json']});
  const got=chk.data.theme.files.nodes[0].body.content;
  console.log('readback equals local:',got===newTxt,'| theme',chk.data.theme.name,chk.data.theme.role,chk.data.theme.updatedAt);
  console.log('footer sha256:',crypto.createHash('sha256').update(got,'utf8').digest('hex'));
  console.log('contains exact line:',got.indexOf('© 2026 WardrobeClear. All rights reserved. Powered by Shopify')>=0);
  console.log('contains nowrap:',got.indexOf('white-space:nowrap')>=0,'| contains clamp:',got.indexOf('clamp(9px,2.55vw,12px)')>=0);
  console.log('other footer settings intact:',got.indexOf('"show_currency": false')>=0&&got.indexOf('"show_language": false')>=0&&got.indexOf('"svg": "visa,paypal,master,american_express,diners_club"')>=0&&got.indexOf('"menu": "help"')>=0);
})();
