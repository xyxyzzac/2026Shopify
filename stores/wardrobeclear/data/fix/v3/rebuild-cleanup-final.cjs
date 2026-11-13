const fs=require('fs');
const base='stores/wardrobeclear/data/fix/v3/';const src=base+'theme-copy-scan/';const out=base+'theme-cleanup-after/';
function load(fn){const t=fs.readFileSync(src+fn,'utf8');const i=t.indexOf('*/');const s=t.indexOf('{',i);return {prefix:t.slice(0,s),json:JSON.parse(t.slice(s))};}
function save(fn,prefix,json){let t=prefix+JSON.stringify(json,null,2);const o=fs.readFileSync(src+fn,'utf8');const m=o.match(/\n+$/);t=t.replace(/\n+$/,'')+(m?m[0]:'');fs.writeFileSync(out+fn,t,'utf8');}
function removeBlocks(json,pathKeys,keys){
  let o=json;for(const k of pathKeys)o=o[k];
  for(const k of keys)delete o.blocks[k];
  o.block_order=o.block_order.filter(x=>!keys.includes(x));
}
// product.json
{
  const {prefix,json}=load('templates__product.json');
  const g=json.sections['main-product'].blocks['group_product_rjwCiM'];
  removeBlocks(json,['sections','main-product','blocks','group_product_rjwCiM'],['custom_liquid_b6cTB9','custom_liquid_JCkTRG','custom_liquid_M84j8r','product_countdown_kTqkaR','custom_liquid_Fq6rGT']);
  if(g.blocks.product_badges_3qxfaW)g.blocks.product_badges_3qxfaW.settings.content='';
  save('templates__product.json',prefix,json);
  console.log('PDP blocks now:',Object.keys(g.blocks).join(','));
  console.log('PDP block_order:',JSON.stringify(g.block_order));
}
// cart.json
{
  const {prefix,json}=load('templates__cart.json');
  json.sections.main.settings.use_countdown_cart=false;
  delete json.sections['testimonials_8JzFUn'];
  json.order=json.order.filter(x=>x!=='testimonials_8JzFUn');
  save('templates__cart.json',prefix,json);
  console.log('cart order:',JSON.stringify(json.order));
}
// quickview
{
  const {prefix,json}=load('templates__product.only_config.json');
  removeBlocks(json,['sections','main-quick-view','blocks','quickview_content_NrghkX'],['product_badges_zNVJpA']);
  save('templates__product.only_config.json',prefix,json);
  const qc=json.sections['main-quick-view'].blocks['quickview_content_NrghkX'];
  console.log('quickview block_order:',JSON.stringify(qc.block_order));
}
// vars
const files=[
 {filename:'templates/product.json',body:{type:'TEXT',value:fs.readFileSync(out+'templates__product.json','utf8')}},
 {filename:'templates/cart.json',body:{type:'TEXT',value:fs.readFileSync(out+'templates__cart.json','utf8')}},
 {filename:'templates/product.only_config.json',body:{type:'TEXT',value:fs.readFileSync(out+'templates__product.only_config.json','utf8')}},
];
fs.writeFileSync(base+'vars-theme-cleanup-patch.json',JSON.stringify({themeId:'gid://shopify/OnlineStoreTheme/189961601257',files},null,1),'utf8');
// verify
const bad=['people are viewing this right now','people adding to cart now','items sold this month','Buy 4 Get 1 Free','NEW10','HURRY UP','Selling fast','testimonials_8JzFUn','"use_countdown_cart": true','product_badges_zNVJpA'];
for(const fn of ['templates__product.json','templates__cart.json','templates__product.only_config.json']){
  const t=fs.readFileSync(out+fn,'utf8');
  for(const b of bad)if(t.includes(b))console.log('REMAINS',b,'in',fn);
}
console.log('verify done; sizes:',fs.statSync(out+'templates__product.json').size,fs.statSync(out+'templates__cart.json').size,fs.statSync(out+'templates__product.only_config.json').size);
