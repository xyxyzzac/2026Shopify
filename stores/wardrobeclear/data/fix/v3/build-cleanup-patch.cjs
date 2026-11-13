const fs=require('fs');const path=require('path');
const srcDir='stores/wardrobeclear/data/fix/v3/theme-copy-scan';
const outDir='stores/wardrobeclear/data/fix/v3/theme-cleanup-after';
fs.mkdirSync(outDir,{recursive:true});
function loadFull(fn){return fs.readFileSync(path.join(srcDir,fn),'utf8');}
function splitComment(text){const i=text.indexOf('*/');const start=text.indexOf('{',i);return {prefix:text.slice(0,start),json:text.slice(start)};}
function delBlocks(json, sectionPath, keys){
  // sectionPath: array of keys to reach the object that has blocks/block_order
  let o=json; for(const k of sectionPath){o=o[k]; if(!o) throw new Error('path fail '+k);}
  const removed=[];
  for(const k of keys){ if(o.blocks&&o.blocks[k]){delete o.blocks[k];removed.push(k);} }
  if(Array.isArray(o.block_order)) o.block_order=o.block_order.filter(x=>!keys.includes(x));
  return removed;
}
// 1. product.json
{
  const raw=loadFull('templates__product.json');const p=splitComment(raw);const j=JSON.parse(p.json);
  const removed=delBlocks(j,['sections','main-product','blocks','group_product_rjwCiM'],
    ['custom_liquid_b6cTB9','custom_liquid_JCkTRG','custom_liquid_M84j8r','product_countdown_kTqkaR','custom_liquid_Fq6rGT']);
  fs.writeFileSync(path.join(outDir,'templates__product.json'),p.prefix+JSON.stringify(j,null,2),'utf8');
  console.log('product.json removed:',removed.join(','));
}
// 2. cart.json
{
  const raw=loadFull('templates__cart.json');const p=splitComment(raw);const j=JSON.parse(p.json);
  j.sections.main.settings.use_countdown_cart=false;
  delete j.sections['testimonials_8JzFUn'];
  j.order=j.order.filter(x=>x!=='testimonials_8JzFUn');
  fs.writeFileSync(path.join(outDir,'templates__cart.json'),p.prefix+JSON.stringify(j,null,2),'utf8');
  console.log('cart.json: use_countdown_cart=false, testimonials section removed; order=',JSON.stringify(j.order));
}
// 3. product.only_config.json
{
  const raw=loadFull('templates__product.only_config.json');const p=splitComment(raw);const j=JSON.parse(p.json);
  const removed=delBlocks(j,['sections','main-quick-view','blocks','quickview_content_NrghkX'],['product_badges_zNVJpA']);
  fs.writeFileSync(path.join(outDir,'templates__product.only_config.json'),p.prefix+JSON.stringify(j,null,2),'utf8');
  console.log('quickview removed:',removed.join(','));
}
// 4. upsert vars (not executed)
const themeId='gid://shopify/OnlineStoreTheme/189961601257';
const files=[
  ['sections/../templates/product.json','templates__product.json'],
  ['templates/cart.json','templates__cart.json'],
  ['templates/product.only_config.json','templates__product.only_config.json'],
].map(([target,local])=>({filename:target,body:{type:'TEXT',value:fs.readFileSync(path.join(outDir,local),'utf8')}}));
// fix path typo above
files[0].filename='templates/product.json';
fs.writeFileSync('stores/wardrobeclear/data/fix/v3/vars-theme-cleanup-patch.json',JSON.stringify({themeId,files},null,1),'utf8');
console.log('vars written:',JSON.stringify(files.map(f=>f.filename)));
// re-parse after files
for(const fn of ['templates__product.json','templates__cart.json','templates__product.only_config.json']){
  const t=fs.readFileSync(path.join(outDir,fn),'utf8');const q=splitComment(t);JSON.parse(q.json);console.log('re-parse OK',fn);
}
