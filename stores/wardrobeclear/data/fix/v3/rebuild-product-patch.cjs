const fs=require('fs'),path=require('path');
const base='stores/wardrobeclear/data/fix/v3/';const src=base+'theme-copy-scan/';const out=base+'theme-cleanup-after/';
function load(fn){const t=fs.readFileSync(src+fn,'utf8');const i=t.indexOf('*/');const s=t.indexOf('{',i);return {prefix:t.slice(0,s),json:JSON.parse(t.slice(s))};}
function save(fn,prefix,json){let t=prefix+JSON.stringify(json,null,2);const o=fs.readFileSync(src+fn,'utf8');const m=o.match(/\n+$/);t=t.replace(/\n+$/,'')+(m?m[0]:'');fs.writeFileSync(out+fn,t,'utf8');}
// product.json: blank the latent random badge content on PDP badge block
{
  const {prefix,json}=load('templates__product.json');
  const g=json.sections['main-product'].blocks['group_product_rjwCiM'];
  if(g.blocks.product_badges_3qxfaW) g.blocks.product_badges_3qxfaW.settings.content='';
  save('templates__product.json',prefix,json);
  console.log('product.json badges content cleared; blocks:',Object.keys(g.blocks).filter(k=>k.includes('custom_liquid')||k.includes('countdown')||k.includes('badges')).join(','));
}
// rebuild vars
const files=[
 {filename:'templates/product.json',body:{type:'TEXT',value:fs.readFileSync(out+'templates__product.json','utf8')}},
 {filename:'templates/cart.json',body:{type:'TEXT',value:fs.readFileSync(out+'templates__cart.json','utf8')}},
 {filename:'templates/product.only_config.json',body:{type:'TEXT',value:fs.readFileSync(out+'templates__product.only_config.json','utf8')}},
];
fs.writeFileSync(base+'vars-theme-cleanup-patch.json',JSON.stringify({themeId:'gid://shopify/OnlineStoreTheme/189961601257',files},null,1),'utf8');
console.log('vars rebuilt');
// verify no fake strings in after files
const bad=['people are viewing this right now','people adding to cart now','items sold this month','Buy 4 Get 1 Free','NEW10','HURRY UP','Selling fast','testimonials_8JzFUn','"use_countdown_cart": true','product_badges_zNVJpA'];
for(const fn of ['templates__product.json','templates__cart.json','templates__product.only_config.json']){
  const t=fs.readFileSync(out+fn,'utf8');
  for(const b of bad)if(t.includes(b))console.log('REMAINS',b,'in',fn);
}
console.log('final verify done');
