
const fs=require('fs');
const base='stores/wardrobeclear/data/fix/v3/';
const mainTxt=fs.readFileSync(base+'copyright-main-footer-group.json','utf8');
const vars={themeId:'gid://shopify/OnlineStoreTheme/190029922537',files:[{filename:'sections/footer-group.json',body:{type:'TEXT',value:mainTxt}}]};
fs.writeFileSync(base+'vars-copyright-rollback.json',JSON.stringify(vars,null,1),'utf8');
console.log('rollback vars written');
