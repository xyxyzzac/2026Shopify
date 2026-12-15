const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const d=await call(`query{ automaticDiscountNodes(first:10){ nodes{ id automaticDiscount{ ... on DiscountAutomaticBasic { title customerGets{ items{ __typename ... on DiscountProducts { products(first:5){nodes{id handle}} } ... on AllDiscountItems { allItems } } } } } } } }`);
 if(d.errors) console.log('ERR '+JSON.stringify(d.errors));
 (d.data&&d.data.automaticDiscountNodes.nodes||[]).forEach(n=>{const a=n.automaticDiscount;const it=a.customerGets.items;console.log(a.title+' | items='+JSON.stringify(it));});
})();
