const fs=require('fs');const base='stores/wardrobeclear/data/fix/v3/theme-copy-scan/';
function loadJson(fn){const t=fs.readFileSync(base+fn,'utf8');const i=t.indexOf('{');return JSON.parse(t.slice(i));}
const prod=loadJson('templates__product.json');
const group=prod.sections['main-product'].blocks['group_product_rjwCiM'].blocks;
for(const k of ['custom_liquid_b6cTB9','custom_liquid_JCkTRG','custom_liquid_M84j8r','custom_liquid_WpKrUN','custom_liquid_Fq6rGT','product_badges_3qxfaW','product_countdown_kTqkaR']){
  const b=group[k];
  if(!b){console.log(k,'MISSING');continue;}
  console.log('\n===== '+k+' type='+b.type+' =====');
  if(b.settings.liquid){console.log('RAW liquid (first 1500 chars):');console.log(b.settings.liquid.slice(0,1500));}
  else console.log(JSON.stringify(b.settings,null,1).slice(0,800));
}
console.log('\n\n===== cart.json countdown/testimonials =====');
const cart=loadJson('templates__cart.json');
console.log('main settings:',JSON.stringify(cart.sections.main.settings,null,1));
const testi=cart.sections.testimonials_8JzFUn;
if(testi){console.log('testimonials section settings:',JSON.stringify(testi.settings,null,1).slice(0,1200));for(const [k,v] of Object.entries(testi.blocks||{})){console.log('  block',k,JSON.stringify(v).slice(0,400));}}
