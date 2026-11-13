const fs=require('fs');const path=require('path');
const beforeDir='stores/wardrobeclear/data/fix/v3/theme-before';
const afterDir='stores/wardrobeclear/data/fix/v3/theme-after';
fs.mkdirSync(afterDir,{recursive:true});
function splitComment(text){
  const idx=text.indexOf('*/');
  if(idx===-1) return {prefix:'',json:text};
  const prefix=text.slice(0,idx+2);
  let rest=text.slice(idx+2);
  const start=rest.indexOf('{');
  return {prefix:prefix+rest.slice(0,start),json:rest.slice(start)};
}
// ---- header-group ----
let hRaw=fs.readFileSync(path.join(beforeDir,'sections__header-group.json'),'utf8');
let h=splitComment(hRaw);
let hJson=JSON.parse(h.json);
const sectionKey='top_bar_localization';
hJson.sections[sectionKey]={
  type:'top-bar',
  blocks:{
    'topbar_cur_localization':{
      type:'cur',
      settings:{
        html:'<style>.hdt-top-bar__cur{text-align:right!important}</style>',
        show_currency:true,
        show_language:true,
        hide:false
      }
    }
  },
  block_order:['topbar_cur_localization'],
  settings:{color_scheme:'scheme-1',show_line_separator:false,fullwidth:false}
};
// order: announcement -> top bar -> header
hJson.order=['announcement_bar_eyVba7',sectionKey,'header'];
const hOut=h.prefix+JSON.stringify(hJson,null,2);
fs.writeFileSync(path.join(afterDir,'sections__header-group.json'),hOut,'utf8');
// ---- footer-group ----
let fRaw=fs.readFileSync(path.join(beforeDir,'sections__footer-group.json'),'utf8');
let f=splitComment(fRaw);
let fJson=JSON.parse(f.json);
const footerKey=Object.keys(fJson.sections)[0];
fJson.sections[footerKey].settings.show_currency=false;
fJson.sections[footerKey].settings.show_language=false;
const fOut=f.prefix+JSON.stringify(fJson,null,2);
fs.writeFileSync(path.join(afterDir,'sections__footer-group.json'),fOut,'utf8');
// ---- upsert vars ----
const vars={themeId:'gid://shopify/OnlineStoreTheme/189961601257',files:[
  {filename:'sections/header-group.json',body:{type:'TEXT',value:hOut}},
  {filename:'sections/footer-group.json',body:{type:'TEXT',value:fOut}}
]};
fs.writeFileSync('stores/wardrobeclear/data/fix/v3/vars-theme-upsert-selector.json',JSON.stringify(vars),'utf8');
console.log('header-group after chars',hOut.length);
console.log('footer-group after chars',fOut.length);
console.log('section added:',sectionKey,'| order:',JSON.stringify(hJson.order));
console.log('footer show_currency/show_language:',fJson.sections[footerKey].settings.show_currency,fJson.sections[footerKey].settings.show_language);
// sanity re-parse
JSON.parse(splitComment(hOut).json);JSON.parse(splitComment(fOut).json);
console.log('re-parse OK');
