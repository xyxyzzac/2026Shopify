const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const p=await call('query{ productByHandle(handle:"glomyx-motor-scent"){ id media(first:60){nodes{id}} variants(first:30){nodes{ title image{ id } price compareAtPrice }} } }');
 const pr=p.data.productByHandle;
 const withImg=pr.variants.nodes.filter(v=>v.image).length;
 console.log('media='+pr.media.nodes.length+' variants='+pr.variants.nodes.length+' withImage='+withImg);
 const f=await call('query($id:ID!,$n:[String!]){ theme(id:$id){ files(filenames:$n){ nodes{ filename size body{ ... on OnlineStoreThemeFileBodyText { content } } } } } }',{id:'gid://shopify/OnlineStoreTheme/189095772248',n:['templates/product.1to1-motor.json']});
 const b=f.data.theme.files.nodes[0];
 const c=b.body&&b.body.content||'';
 console.log('tpl size='+b.size+' bundleBlock='+(c.match(/custom_liquid_bundle/g)||[]).length+' buy2='+c.includes('41.99')+' buy3='+c.includes('53.98')+' save1799='+c.includes('17.99')+' save3599='+c.includes('35.99'));
 const d=await call('query{ automaticDiscountNodes(first:10){ nodes{ id automaticDiscount{ ... on DiscountAutomaticBasic { title status startsAt customerGets{ value{ ... on DiscountAmount { amount } ... on DiscountPercentage { percentage } } } minimumRequirement{ ... on DiscountMinimumQuantity { greaterThanOrEqualToQuantity } } } } } } }');
 console.log('discounts='+JSON.stringify(d.data&&d.data.automaticDiscountNodes?d.data.automaticDiscountNodes.nodes.map(n=>({t:n.automaticDiscount.title,s:n.automaticDiscount.status,q:n.automaticDiscount.minimumRequirement&&n.automaticDiscount.minimumRequirement.greaterThanOrEqualToQuantity,pc:n.automaticDiscount.customerGets&&n.automaticDiscount.customerGets.value&&n.automaticDiscount.customerGets.value.percentage})):d.errors));
})();
