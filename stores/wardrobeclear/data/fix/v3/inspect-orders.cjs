const fs=require('fs');const base='stores/wardrobeclear/data/fix/v3/theme-copy-scan/';
function load(fn){const t=fs.readFileSync(base+fn,'utf8');const i=t.indexOf('{');return JSON.parse(t.slice(i));}
const idx=load('templates__index.json');
for(const sk of ['featured_product_UFcY8K','featured_product_ERzfX9']){
  const s=idx.sections[sk];const g=s.blocks['group_product_c6JyTz']||s.blocks['group_product_h4feNB'];
  console.log(sk,'section disabled=',s.disabled||false,'| sections keys:',Object.keys(s).join(','));
  if(g){console.log('  group blocks:',Object.keys(g.blocks).join(','));
    console.log('  group block_order:',JSON.stringify(g.block_order));}
}
console.log('index order:',JSON.stringify(idx.order));
const pc=load('templates__product.only_config.json');
const qv=pc.sections['main-quick-view'];console.log('\nquickview blocks:',Object.keys(qv.blocks));
const qc=qv.blocks['quickview_content_NrghkX'];console.log(' quickview_content block_order:',JSON.stringify(qc.block_order));
const cart=load('templates__cart.json');console.log('\ncart sections:',Object.keys(cart.sections));console.log('cart order:',JSON.stringify(cart.order));
const prod=load('templates__product.json');
const g=prod.sections['main-product'].blocks['group_product_rjwCiM'];console.log('\nPDP group block_order:',JSON.stringify(g.block_order));
