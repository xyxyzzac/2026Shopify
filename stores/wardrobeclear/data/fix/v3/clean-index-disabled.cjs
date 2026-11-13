
const fs=require('fs');
const dir='stores/wardrobeclear/data/fix/v3/theme-neutral-after/';
const fn='templates__index.json';
const t=fs.readFileSync(dir+fn,'utf8');
const i=t.indexOf('*/');const s=t.indexOf('{',i);
const prefix=t.slice(0,s);const j=JSON.parse(t.slice(s));
const NEUTRAL='<p>Estimated delivery: <strong>8–20 business days</strong> after dispatch.</p>';
const D20='<p>Refund within <strong>30 days</strong> of delivery — no need to send anything back. Duties and import taxes are covered by us.</p>';
function cleanPay(svg){return String(svg||'').split(',').map(function(x){return x.trim();}).filter(Boolean).filter(function(x){return ['paypal','amazon_payments'].indexOf(x)===-1;}).join(',');}
let stats={countdown:0,delivery:0,trust:0,badges:0};
for(const sk of Object.keys(j.sections)){
  const sec=j.sections[sk];
  if(sec.type!=='featured-product') continue;
  (function walk(o){
    if(o&&typeof o==='object'){
      if(o.type==='_product-countdown'&&o.settings){o.settings.content='';stats.countdown++;}
      else if(o.type==='_delivery_return'&&o.settings){o.settings.content_devivery=NEUTRAL;o.settings.content_return=D20;stats.delivery++;}
      else if(o.type==='_product-trust-badge'&&o.settings){o.settings.svg=cleanPay(o.settings.svg);stats.trust++;}
      else if(o.type==='_product-badges'&&o.settings){o.settings.content='';stats.badges++;}
      for(const k of Object.keys(o)){const v=o[k];if(v&&typeof v==='object')walk(v);}
    }
  })(sec);
}
const src=fs.readFileSync(dir+fn,'utf8');
const m=src.match(/\n+$/);
let out=prefix+JSON.stringify(j,null,2);out=out.replace(/\n+$/,'')+(m?m[0]:'');
fs.writeFileSync(dir+fn,out,'utf8');
JSON.parse(out.slice(out.indexOf('{',out.indexOf('*/'))));
console.log('index disabled-section cleanup:',JSON.stringify(stats),'chars',out.length);
