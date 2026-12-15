const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const p=await call('query($h:String!){ productByHandle(handle:$h){ descriptionHtml updatedAt } }',{h:'glomyx-motor-scent'});
 const d=p.data.productByHandle.descriptionHtml;
 const c=(re)=>(d.match(re)||[]).length;
 console.log('len=',d.length,'updatedAt=',p.data.productByHandle.updatedAt);
 console.log('mr-card=',c(/class="mr-card"/g),'tr-card=',c(/class="tr-card"/g),'details=',c(/<details/g),'h2=',c(/<h2/g),'h3=',c(/<h3/g));
 console.log('Real homes=',c(/Real homes, real mist/g),'Trustpilot=',c(/Trustpilot Reviews/g),'Excellent=',c(/Excellent 4\.8/g));
 console.log('#ffbd00=',c(/#ffbd00/gi),'#00b67a=',c(/#00b67a/gi),'cdn=',c(/cdn\.shopify\.com/g),'myshopline=',c(/myshopline/g),'hljssy=',c(/hljssy/gi));
 console.log('styles=',c(/<style/g),'sections=',c(/<section/g));
 console.log('names:', ['Tom H.','Daniel R.','Sarah L.','Chris P.','Alex M.','Jonas K.','Marcus T.'].map(n=>n+'='+c(new RegExp(n.replace('.','\\.'),'g'))).join(' '));
})();
