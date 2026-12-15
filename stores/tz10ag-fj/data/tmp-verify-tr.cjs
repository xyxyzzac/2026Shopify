const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const p=await call('query($h:String!){ productByHandle(handle:$h){ descriptionHtml } }',{h:'glomyx-motor-scent'});
 const d=p.data.productByHandle.descriptionHtml;
 const i=d.indexOf('Trustpilot Reviews');
 console.log('snippet:', d.slice(i-200,i+700).replace(/\s+/g,' '));
 console.log('has 4.8:', d.includes('4.8'), '| count 4.8:', (d.match(/4\.8/g)||[]).length);
})();
