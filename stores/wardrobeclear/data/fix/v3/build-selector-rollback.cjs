
const fs=require('fs');
const base='stores/wardrobeclear/data/fix/v3/';
const files=[
 {filename:'sections/header-group.json',body:{type:'TEXT',value:fs.readFileSync(base+'main-header-group.json','utf8')}},
 {filename:'sections/footer-group.json',body:{type:'TEXT',value:fs.readFileSync(base+'main-footer-group.json','utf8')}},
];
fs.writeFileSync(base+'vars-selector-only-rollback.json',JSON.stringify({themeId:'gid://shopify/OnlineStoreTheme/190024319209',files},null,1),'utf8');
console.log('rollback vars written');
