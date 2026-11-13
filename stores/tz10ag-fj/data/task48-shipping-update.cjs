const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const API='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
async function gql(q,v){ const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token},body:JSON.stringify({query:q,variables:v})}); const t=await r.text(); const j=JSON.parse(t); if(j.errors) throw new Error(JSON.stringify(j.errors).slice(0,700)); return j.data; }
(async()=>{
  const out={};
  const body=fs.readFileSync('stores/tz10ag-fj/data/pages/task48-shipping/shipping-europe.html','utf8');
  out.page=(await gql('mutation($id: ID!, $page: PageUpdateInput!){ pageUpdate(id:$id,page:$page){ page{id handle title isPublished} userErrors{field message} } }',{id:'gid://shopify/Page/167995703384',page:{body}})).pageUpdate;
  console.log('PAGE:',JSON.stringify(out.page));
  out.policy=(await gql('mutation($p: ShopPolicyInput!){ shopPolicyUpdate(shopPolicy:$p){ shopPolicy{id type title} userErrors{field message} } }',{p:{type:'SHIPPING_POLICY',body}})).shopPolicyUpdate;
  console.log('POLICY:',JSON.stringify(out.policy));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task48-shipping-update.json',JSON.stringify(out,null,1));
})().catch(function(e){console.error('ERR '+e.message);process.exit(1);});