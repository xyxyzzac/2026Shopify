const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));
const G=T.access_token;
const handles=['brightmas-smart-balcony-lights','glomyx-4k-64mp-flip-screen-digital-camera','glomyx-motor-scent','diy-led-pixel-curtain-lights','glowlume-lights','christmas','merryglow-christmas-sky-projector-220307684601'];
const q=`query($h:String!){productByHandle(handle:$h){id handle title templateSuffix descriptionHtml media(first:60){nodes{id}} updatedAt variants(first:50){nodes{id sku price compareAtPrice inventoryQuantity selectedOptions{name value}}} }}`;
(async()=>{
 const out=[];
 for(const h of handles){
  const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:{h}})});
  const j=await r.json();
  if(!j.data||!j.data.productByHandle){out.push({handle:h,error:JSON.stringify(j.errors||j)});continue;}
  const p=j.data.productByHandle; const d=p.descriptionHtml||'';
  const c=(re)=>(d.match(re)||[]).length;
  out.push({handle:h,title:p.title,suffix:p.templateSuffix,descLen:d.length,media:p.media.nodes.length,updatedAt:p.updatedAt,
   h2:c(/<h2/gi),h3:c(/<h3/gi),p:c(/<p[ >]/gi),img:c(/<img/gi),details:c(/<details/gi),svg:c(/<svg/gi),
   fbClear:c(/fb-clear/g),fbCard:c(/fb-card/g),mrCard:c(/mr-card/g),trCard:c(/tr-card/g),style:c(/<style/gi),script:c(/<script/gi),
   brand:(d.match(/bdzuml|buvoraq|hljssy|myshopline/gi)||[]).length, glomyx:c(/Glomyx/gi),
   shipsWithin:c(/Ships within/gi), freeShip:c(/Free shipping/gi), worldwide:c(/Worldwide delivery/gi), ret30:c(/30-day returns/gi), secure:c(/Secure payments/gi),
   p3bd:c(/3 business days/gi), p2bd:c(/2 business days/gi), p48:c(/48 hours/gi), p1017:c(/10–17/gi),
   variants:p.variants.nodes.map(v=>({sku:v.sku,price:v.price,compare:v.compareAtPrice,inv:v.inventoryQuantity,opt:v.selectedOptions.map(o=>o.value).join('/')}))});
 }
 fs.writeFileSync('stores/tz10ag-fj/data/tmp-ceo-1to1-audit.json',JSON.stringify(out,null,2));
 for(const o of out){ if(o.error){console.log(o.handle,'ERROR',o.error.slice(0,140));continue;} console.log(`\n== ${o.handle} [${o.suffix}] len=${o.descLen} media=${o.media} h2=${o.h2} h3=${o.h3} p=${o.p} img=${o.img} details=${o.details} svg=${o.svg} fbClear=${o.fbClear} mrCard=${o.mrCard} trCard=${o.trCard} style=${o.style} script=${o.script} brand=${o.brand}`); console.log(`   ships=${o.shipsWithin} freeShip=${o.freeShip} worldwide=${o.worldwide} ret30=${o.ret30} secure=${o.secure} | 3bd=${o.p3bd} 2bd=${o.p2bd} 48h=${o.p48} 10-17=${o.p1017}`); console.log('   variants='+o.variants.length+' '+o.variants.slice(0,3).map(v=>`${v.sku||'NULL'}:${v.price}/${v.compare||'-'}/${v.inv}`).join(' | ')); }
})();
