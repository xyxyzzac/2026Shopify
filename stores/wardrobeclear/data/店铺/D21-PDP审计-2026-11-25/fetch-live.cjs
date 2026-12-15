const fs=require('fs');
const u='https://wardrobeclear.com/products/fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants';
(async()=>{
 const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36','Accept-Language':'en-US,en;q=0.9','Accept':'text/html'}});
 const t=await r.text();
 fs.writeFileSync('stores/wardrobeclear/data/店铺/D21-PDP审计-2026-11-25/pdp-live.html',t,'utf8');
 console.log('STATUS',r.status,'BYTES',t.length);
 const m=(re)=>{const x=t.match(re);return x?x[1]:null};
 console.log('TITLE',m(/<title>([^<]*)<\/title>/));
 console.log('SCRIPT_JSON', /var meta = \{/.test(t), 'theme', /Shopify\.theme/.test(t));
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
