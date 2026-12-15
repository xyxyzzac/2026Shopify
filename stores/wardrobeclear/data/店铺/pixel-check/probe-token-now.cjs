const fs=require('fs');
const tok=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8'));
const q='{ shop { name currencyCode } orders(first:1, query:"name:#19013470355689"){ nodes { id name createdAt displayFinancialStatus displayFulfillmentStatus totalPriceSet{shopMoney{amount currencyCode}} } } }';
(async()=>{
  const r=await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok.access_token},body:JSON.stringify({query:q})});
  const t=await r.text();
  console.log('STATUS',r.status);
  console.log(t.slice(0,600));
})().catch(e=>console.log('ERR',e.message));