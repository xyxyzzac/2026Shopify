const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const q=`query{productByHandle(handle:"glomyx-4k-64mp-flip-screen-digital-camera"){descriptionHtml}}`;
const cnt=(s,re)=>(s.match(re)||[]).length;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q})});const j=await r.json();const d=j.data.productByHandle.descriptionHtml;
console.log('len='+d.length,'card='+cnt(d,/gmx-camx-card/g),'ship='+cnt(d,/>Shipping</g),'chat='+cnt(d,/>Chat with us</g),'secure='+cnt(d,/>Secure payments</g),'ret30='+cnt(d,/30-day returns & exchanges/g));
console.log('img='+cnt(d,/<img/g),'buvoraq='+cnt(d,/buvoraq/gi),'emma='+cnt(d,/emma-720/g),'lucas='+cnt(d,/lucas-720/g),'mailto='+cnt(d,/mailto:/g));
console.log('grid4='+cnt(d,/repeat\(4,minmax\(0,1fr\)\)/g),'mobile1='+cnt(d,/[^-]grid-template-columns:1fr/g),'749='+cnt(d,/max-width:\s*749px/g));
})();
