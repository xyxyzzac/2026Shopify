
const fs=require('fs');
const TOKEN=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const SHOP='xhj8pg-ir.myshopify.com',VERSION='2025-07';
const NEW='gid://shopify/OnlineStoreTheme/190029922537';
async function gql(query,variables){
  const r=await fetch('https://'+SHOP+'/admin/api/'+VERSION+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':TOKEN},body:JSON.stringify({query,variables})});
  const t=await r.text(); if(!r.ok) throw new Error('HTTP '+r.status+' '+t.slice(0,300)); return JSON.parse(t);
}
const sleep=function(ms){return new Promise(function(res){setTimeout(res,ms);});};
(async function(){
  const QF='query F($id: ID!, $filenames: [String!]!) { theme(id: $id) { id name role updatedAt files(filenames: $filenames) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } userErrors { filename code } } } }';
  let curTxt=null;
  for(let attempt=1;attempt<=12;attempt++){
    const cur=await gql(QF,{id:NEW,filenames:['sections/footer-group.json']});
    if(cur.errors){console.log('attempt',attempt,'errors',JSON.stringify(cur.errors).slice(0,200));await sleep(3000);continue;}
    const th=cur.data.theme;
    const nodes=th.files.nodes;
    if(nodes.length&&nodes[0].body&&nodes[0].body.content){curTxt=nodes[0].body.content;console.log('attempt',attempt,'got footer-group chars',curTxt.length,'theme role',th.role);break;}
    console.log('attempt',attempt,'files not ready yet; userErrors',JSON.stringify(th.files.userErrors));await sleep(3000);
  }
  if(!curTxt) throw new Error('footer not available after retries');
  const oldLine='"text_copR": "© [year] <span class=\\"\\">wardrobeclear</span>. All rights reserved.",';
  const newLine='"text_copR": "<span class=\\"hdt-s-text2 hdt-text-xs\\" style=\\"display:block;line-height:1.6;\\">© 2026 WardrobeClear. Powered by Shopify</span>",';
  if(curTxt.indexOf(oldLine)<0) throw new Error('text_copR line not found');
  const newTxt=curTxt.replace(oldLine,newLine);
  const i=newTxt.indexOf('*/'); JSON.parse(newTxt.slice(newTxt.indexOf('{',i)));
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/copyright-before-footer-group.json',curTxt,'utf8');
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/copyright-after-footer-group.json',newTxt,'utf8');
  console.log('footer replaced chars',curTxt.length,'->',newTxt.length);
  const files=[{filename:'sections/footer-group.json',body:{type:'TEXT',value:newTxt}}];
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/vars-copyright-upsert.json',JSON.stringify({themeId:NEW,files},null,1),'utf8');
  const U='mutation U($themeId: ID!, $files: [OnlineStoreThemeFilesUpsertFileInput!]!) { themeFilesUpsert(themeId: $themeId, files: $files) { upsertedThemeFiles { filename size } userErrors { filename code message } } }';
  const up=await gql(U,{themeId:NEW,files});
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/res-copyright-upsert.json',JSON.stringify(up,null,1),'utf8');
  console.log('upsert userErrors:',JSON.stringify(up.data.themeFilesUpsert.userErrors),'upserted:',JSON.stringify(up.data.themeFilesUpsert.upsertedThemeFiles));
  const chk=await gql(QF,{id:NEW,filenames:['sections/footer-group.json']});
  const got=chk.data.theme.files.nodes[0].body.content;
  console.log('verify equals local:',got===newTxt,'| theme',chk.data.theme.name,chk.data.theme.role,chk.data.theme.updatedAt);
})();
