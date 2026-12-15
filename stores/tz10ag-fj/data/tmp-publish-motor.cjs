const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const m=await call('mutation($id:ID!){ themePublish(id:$id){ theme{ id name role } userErrors{field message} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 console.log('publish='+JSON.stringify(m));
 const t=await call('query{ themes(first:30){ nodes{ id name role } } }');
 console.log('main='+JSON.stringify(t.data.themes.nodes.filter(x=>x.role==='MAIN')));
})();
