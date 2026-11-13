const fs=require('fs'),path=require('path');
const beforeDir='stores/wardrobeclear/data/fix/v3/theme-before';
const h=fs.readFileSync(path.join(beforeDir,'sections__header-group.json'),'utf8');
const f=fs.readFileSync(path.join(beforeDir,'sections__footer-group.json'),'utf8');
const vars={themeId:'gid://shopify/OnlineStoreTheme/189961601257',files:[
  {filename:'sections/header-group.json',body:{type:'TEXT',value:h}},
  {filename:'sections/footer-group.json',body:{type:'TEXT',value:f}}
]};
fs.writeFileSync('stores/wardrobeclear/data/fix/v3/vars-theme-rollback-selector.json',JSON.stringify(vars),'utf8');
console.log('rollback vars written; header chars',h.length,'footer chars',f.length);
