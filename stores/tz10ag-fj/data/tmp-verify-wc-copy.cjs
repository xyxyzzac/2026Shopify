const fs=require('fs');
const W=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const q='query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { id name role files(first:4, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }';
const strip=(c)=>JSON.parse(c.replace(/^\s*\/\*[\s\S]*?\*\//,''));
(async()=>{
 const ids=['gid://shopify/OnlineStoreTheme/190755537129','gid://shopify/OnlineStoreTheme/190777622761'];
 const r=await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':W},body:JSON.stringify({query:q,variables:{ids,n:['config/settings_data.json']}})});
 const j=await r.json(); if(j.errors) console.log('ERR '+JSON.stringify(j.errors).slice(0,300));
 const out={};
 for(const n of j.data.nodes){ const s=strip(n.files.nodes[0].body.content).current; out[n.id.split('/').pop()]=s; console.log(n.id.split('/').pop()+' role='+n.role+' keys='+Object.keys(s).length+' free_ship='+s.free_shipping_amount+' accent='+[...new Set(Object.values(s.color_schemes||{}).map(x=>x.settings.accent_color))]); }
 const a=out['190755537129'], b=out['190777622761'];
 const d=[]; for(const k of new Set([...Object.keys(a),...Object.keys(b)])) if(JSON.stringify(a[k])!==JSON.stringify(b[k])) d.push(k);
 console.log('DIFF KEY COUNT='+d.length); console.log(d.map(k=>k+(k==='color_schemes'?'(color)':'')).join(', '));
})();
