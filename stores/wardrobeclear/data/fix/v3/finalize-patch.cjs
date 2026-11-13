const fs=require('fs'),path=require('path');
const base='stores/wardrobeclear/data/fix/v3/';
const src=base+'theme-copy-scan/';const out=base+'theme-cleanup-after/';
// match trailing newlines exactly to source
for(const fn of ['templates__product.json','templates__cart.json','templates__product.only_config.json']){
  const o=fs.readFileSync(src+fn,'utf8');const a=fs.readFileSync(out+fn,'utf8');
  const trail=(s)=>{const m=s.match(/\n+$/);return m?m[0]:'';};
  const fixed=a.replace(/\n+$/,'')+trail(o);
  fs.writeFileSync(out+fn,fixed,'utf8');
  console.log(fn,'src trail',JSON.stringify(trail(o)),'after trail',JSON.stringify(trail(fixed)));
}
// verify fake strings gone / counts
const checks={
 'people are viewing this right now':null,'people adding to cart now':null,'items sold this month':null,
 'Buy 4 Get 1 Free':null,'NEW10':null,'HURRY UP':null,'Selling fast':null,'testimonials_8JzFUn':null,
 'use_countdown_cart": true':null,'product_badges_zNVJpA':null,
};
for(const c of Object.keys(checks)){
  for(const fn of ['templates__product.json','templates__cart.json','templates__product.only_config.json']){
    const t=fs.readFileSync(out+fn,'utf8');
    if(t.includes(c))console.log('REMAINS',c,'in',fn);
  }
}
console.log('verify done');
