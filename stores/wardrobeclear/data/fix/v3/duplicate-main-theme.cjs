
const fs=require('fs');
const TOKEN=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const SHOP='xhj8pg-ir.myshopify.com',VERSION='2025-07';
async function gql(query,variables){
  const r=await fetch('https://'+SHOP+'/admin/api/'+VERSION+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':TOKEN},body:JSON.stringify({query,variables})});
  const t=await r.text(); if(!r.ok) throw new Error('HTTP '+r.status+' '+t.slice(0,300)); return JSON.parse(t);
}
(async function(){
  const M='mutation Dup($id: ID!, $name: String) { themeDuplicate(id: $id, name: $name) { newTheme { id name role updatedAt } userErrors { field message code } } }';
  const r=await gql(M,{id:'gid://shopify/OnlineStoreTheme/189955801321',name:'selector-only-2026-11-10'});
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/res-theme-duplicate.json',JSON.stringify(r,null,1),'utf8');
  console.log(JSON.stringify(r,null,1).slice(0,2000));
})();
