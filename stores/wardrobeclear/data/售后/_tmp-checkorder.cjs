const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..','..','..','..');
const t=JSON.parse(fs.readFileSync(path.join(root,'.tools','secrets','store-token.json'),'utf8'));
const token=t.accessToken||t.token||t.access_token;
const q='query{ orders(first:250, reverse:false, sortKey:CREATED_AT){ nodes{ name email createdAt displayFulfillmentStatus lineItems(first:3){nodes{title quantity}} fulfillments(first:2){ createdAt trackingInfo{number} } } } }';
(async()=>{const r=await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token},body:JSON.stringify({query:q})});const j=await r.json();
if(j.errors){console.log(JSON.stringify(j.errors));return;}
for(const n of j.data.orders.nodes){ if(n.name==='wardrobeclear1058'||/jinez/i.test(n.email||'')||/jinez/i.test(n.name||'')) console.log(JSON.stringify({name:n.name,email:n.email,created:n.createdAt,items:n.lineItems.nodes.map(x=>x.quantity+'x '+x.title.slice(0,50)),tracking:n.fulfillments.flatMap(f=>f.trackingInfo.map(x=>x.number)),fulfilled:n.fulfillments.map(f=>f.createdAt)})); }
})();
