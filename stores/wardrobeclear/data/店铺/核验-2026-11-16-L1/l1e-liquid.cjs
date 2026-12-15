const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../../../../..');
const t=JSON.parse(fs.readFileSync(path.join(ROOT,'.tools/secrets/store-token.json'),'utf8'));
const DOMAIN='xhj8pg-ir.myshopify.com', V='2024-10';
const THEME='190093623529';
(async()=>{
 const key='layout/theme.liquid';
 const url=`https://${DOMAIN}/admin/api/${V}/themes/${THEME}/assets.json?asset[key]=${encodeURIComponent(key)}&fields=key,value,size,updated_at`;
 const r=await fetch(url,{headers:{'X-Shopify-Access-Token':t.access_token,'User-Agent':'l1e/1.0'}});
 const txt=await r.text();
 console.log('HTTP',r.status,'bytes',txt.length);
 if(!r.ok){console.log(txt.slice(0,300));process.exit(1);}
 const j=JSON.parse(txt).asset;
 fs.writeFileSync(path.join(__dirname,'asset-layout__theme.liquid'),j.value,'utf8');
 console.log('saved asset-layout__theme.liquid size',j.size,'updated_at',j.updated_at);
})();
