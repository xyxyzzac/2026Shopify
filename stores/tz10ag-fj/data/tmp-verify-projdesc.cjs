const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const p=await call('query($h:String!){ productByHandle(handle:$h){ descriptionHtml updatedAt } }',{h:'merryglow-christmas-sky-projector-220307684601'});
 const d=p.data.productByHandle.descriptionHtml;
 const count=(re)=>(d.match(re)||[]).length;
 console.log('len=',d.length,'updatedAt=',p.data.productByHandle.updatedAt);
 console.log('<p>',count(/<p[ >]/g),'<h2/3>',count(/<h[23][ >]/g),'<ul>',count(/<ul[ >]/g),'<li>',count(/<li[ >]/g),'<br>',count(/<br/g));
 console.log('bdzuml=',count(/bdzuml/gi),'Glomyx=',count(/Glomyx/g));
 console.log('policy sentences: 3 business days=',count(/3 business days/g),'9–13=',count(/9–13/g),'10–17=',count(/10–17/g),'30 days=',count(/30 (calendar )?days/gi));
 const text=d.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 console.log('plain len=',text.length);
 console.log('HEAD:',text.slice(0,160));
 console.log('TAIL:',text.slice(-260));
})();
