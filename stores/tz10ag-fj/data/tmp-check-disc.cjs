const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const d=await call(`query{ automaticDiscountNodes(first:10){ nodes{ id automaticDiscount{ ... on DiscountAutomaticBasic { title status startsAt endsAt minimumRequirement{ ... on DiscountMinimumQuantity { greaterThanOrEqualToQuantity } } customerGets{ items{ ... on DiscountProducts { products(first:3){nodes{id}} } } value{ ... on DiscountPercentage { percentage } } } } } } } }`);
 if(d.errors) console.log('ERR '+JSON.stringify(d.errors));
 (d.data&&d.data.automaticDiscountNodes.nodes||[]).forEach(n=>{const a=n.automaticDiscount;console.log(a.title+' | '+a.status+' | minQty='+(a.minimumRequirement&&a.minimumRequirement.greaterThanOrEqualToQuantity)+' | pct='+(a.customerGets&&a.customerGets.value&&a.customerGets.value.percentage));});
})();
