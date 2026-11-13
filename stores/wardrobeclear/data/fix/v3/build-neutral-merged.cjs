
const fs=require('fs');
const dir='stores/wardrobeclear/data/fix/v3/theme-neutral-before/';
const outDir='stores/wardrobeclear/data/fix/v3/theme-neutral-after/';
fs.mkdirSync(outDir,{recursive:true});
function load(fn){
  const t=fs.readFileSync(dir+fn,'utf8');
  const i=t.indexOf('*/');
  const s=t.indexOf('{',i);
  return {prefix:t.slice(0,s),json:JSON.parse(t.slice(s))};
}
function save(fn,prefix,json){
  const src=fs.readFileSync(dir+fn,'utf8');
  const m=src.match(/\n+$/);
  let t=prefix+JSON.stringify(json,null,2);
  t=t.replace(/\n+$/,'')+(m?m[0]:'');
  fs.writeFileSync(outDir+fn,t,'utf8');
}
function findObjects(o,pred,acc){
  acc=acc||[];
  if(o&&typeof o==='object'){
    if(pred(o))acc.push(o);
    for(const k of Object.keys(o))findObjects(o[k],pred,acc);
  }
  return acc;
}
function cleanPaymentList(svg){
  const list=String(svg||'').split(',').map(function(x){return x.trim();}).filter(Boolean);
  const keep=list.filter(function(x){return ['paypal','amazon_payments'].indexOf(x)===-1;});
  return keep.join(',');
}
const NEUTRAL='<p>Estimated delivery: <strong>8–20 business days</strong> after dispatch.</p>';
const ICON_NEUTRAL='<p>Free shipping on qualifying orders</p>';
const ANN_NEUTRAL='&nbsp;Free shipping on qualifying orders';

// 1) header-group.json
const h=load('sections__header-group.json');
let annChanged=0;
for(const sec of Object.values(h.json.sections)){
  for(const blk of Object.values((sec.blocks)||{})){
    if(blk.settings && typeof blk.settings.text==='string' && /Free standard shipping/.test(blk.settings.text)){
      blk.settings.text=ANN_NEUTRAL; annChanged++;
    }
  }
}
save('sections__header-group.json',h.prefix,h.json);
console.log('header-group announcements changed:',annChanged);

// 2) index.json
const idx=load('templates__index.json');
let iconChanged=0;
(function walk(o){
  if(o&&typeof o==='object'){
    for(const k of Object.keys(o)){
      const v=o[k];
      if(typeof v==='string' && v.indexOf('Free standard shipping over $30')!==-1){ o[k]=ICON_NEUTRAL; iconChanged++; }
      else walk(v);
    }
  }
})(idx.json);
save('templates__index.json',idx.prefix,idx.json);
console.log('index icon strings changed:',iconChanged);

// 3) product.json
const p=load('templates__product.json');
const prod=p.json;
const mp=prod.sections['main-product'];
const group=Object.values(mp.blocks).find(function(b){return b.type==='_group-product'&&b.blocks;});
if(!group) throw new Error('group not found');
const removed=[];
for(const k of Object.keys(group.blocks)){
  const b=group.blocks[k];
  const liq=(b.settings&&b.settings.liquid)||'';
  if(b.type==='_custom-liquid' && /live-viewers-count|live-activity|monthly-sales|offer-container/.test(liq)){ removed.push(k); }
  else if(b.type==='_product-countdown' && /HURRY/i.test((b.settings&&b.settings.content)||'')){ removed.push(k); }
}
for(const k of removed) delete group.blocks[k];
group.block_order=group.block_order.filter(function(x){return removed.indexOf(x)===-1;});
console.log('product.json removed blocks:',removed.join(','));
// progress bar neutral
let progressFixed=0;
for(const b of Object.values(group.blocks)){
  const liq=(b.settings&&b.settings.liquid)||'';
  if(b.type==='_custom-liquid' && liq.indexOf('free_shipping_threshold')!==-1){
    let x=liq;
    x=x.replace(/\$\{\{ amount_remaining \| divided_by: 100\.0 \| round: 2 \}\} away from free standard shipping/g,'Free shipping on qualifying orders');
    x=x.replace(/You've unlocked free standard shipping!/g,"You've qualified for free shipping!");
    x=x.replace(/🎉 Congratulations! You've qualified for free standard shipping!/g,"🎉 You've qualified for free shipping!");
    x=x.replace(/Free standard shipping on orders over \$30! Add \{\{ amount_remaining \| money \}\} to qualify\./g,'Free shipping on qualifying orders.');
    b.settings.liquid=x; progressFixed++;
  }
}
console.log('progress bar neutralized:',progressFixed);
// badges content clear
let badgeCleared=0;
for(const b of Object.values(group.blocks)){ if(b.type==='_product-badges'){ b.settings=b.settings||{}; b.settings.content=''; badgeCleared++; } }
console.log('badges content cleared:',badgeCleared);
// delivery text + trust badge + delivery-return page
let deliveryFixed=0,trustFixed=0,drFixed=0;
for(const b of Object.values(group.blocks)){
  if(b.type==='_delivery_return'){ b.settings.content_devivery=NEUTRAL; deliveryFixed++; }
  if(b.type==='_product-trust-badge'){ const before=String(b.settings.svg||''); b.settings.svg=cleanPaymentList(before); trustFixed++; }
}
const drs=findObjects(prod,function(o){return o.type==='_product-delivery-return';});
for(const d of drs){ if(d.settings&&d.settings.page_delivery==='shipping-delivery'){ d.settings.page_delivery='shipping-policy'; drFixed++; } }
console.log('delivery fixed',deliveryFixed,'trust badge fixed',trustFixed,'delivery-return page fixed',drFixed);
save('templates__product.json',p.prefix,p.json);

// 4) cart.json
const c=load('templates__cart.json');
c.json.sections.main.settings.use_countdown_cart=false;
let tKey=null;
for(const k of Object.keys(c.json.sections)){ if(c.json.sections[k].type==='testimonials'){ tKey=k; } }
if(tKey){ delete c.json.sections[tKey]; c.json.order=c.json.order.filter(function(x){return x!==tKey;}); }
let cartIcons=0;
for(const b of Object.values(c.json.sections.main.blocks)){ if(b.type==='img_trust'){ b.settings.svg=cleanPaymentList(b.settings.svg); cartIcons++; } }
save('templates__cart.json',c.prefix,c.json);
console.log('cart: countdown off, testimonials removed key=',tKey,'| img_trust fixed',cartIcons,'| order',JSON.stringify(c.json.order));

// 5) product.only_config.json
const q=load('templates__product.only_config.json');
const qv=q.json.sections['main-quick-view'];
const qc=Object.values(qv.blocks).find(function(b){return b.type==='_quickview-content';});
if(!qc) throw new Error('quickview content not found');
const qRemoved=[];
for(const k of Object.keys(qc.blocks)){ if(qc.blocks[k].type==='_product-badges'){ qRemoved.push(k); } }
for(const k of qRemoved) delete qc.blocks[k];
qc.block_order=qc.block_order.filter(function(x){return qRemoved.indexOf(x)===-1;});
save('templates__product.only_config.json',q.prefix,q.json);
console.log('quickview removed:',qRemoved.join(','));

// validate re-parse
for(const fn of ['sections__header-group.json','templates__index.json','templates__product.json','templates__cart.json','templates__product.only_config.json']){
  const t=fs.readFileSync(outDir+fn,'utf8');
  const i=t.indexOf('*/');const s=t.indexOf('{',i);
  JSON.parse(t.slice(s));
  console.log('reparse OK',fn,t.length);
}
