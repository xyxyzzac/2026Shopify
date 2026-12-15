const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../../../../..');
const t=JSON.parse(fs.readFileSync(path.join(ROOT,'.tools/secrets/store-token.json'),'utf8'));
(async()=>{
 const q='{ themes(first:20){ nodes{ id name role createdAt } } }';
 const r=await fetch(`https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json`,{method:'POST',headers:{'X-Shopify-Access-Token':t.access_token,'Content-Type':'application/json'},body:JSON.stringify({query:q})});
 const j=await r.json();
 if(j.errors){console.log('ERR',JSON.stringify(j.errors));process.exit(1)}
 const nodes=j.data.themes.nodes;
 console.log('????',nodes.length);
 for(const n of nodes){ console.log(`${n.role.padEnd(11)} ${n.id.replace('gid://shopify/OnlineStoreTheme/','').padEnd(13)} ${n.name}`); }
 const target=nodes.find(n=>n.id.endsWith('190232166633'));
 console.log('????:',target?JSON.stringify(target):'???');
})();
