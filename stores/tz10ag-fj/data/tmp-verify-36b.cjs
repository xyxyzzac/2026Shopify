const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const names=[]; for(let i=1;i<=11;i++) names.push('snippets/card-product'+i+'.liquid');
const q='query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { id files(first:12, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }';
async function get(id){
 const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:{ids:['gid://shopify/OnlineStoreTheme/'+id],n:names}})});
 const j=await r.json(); return j.data.nodes[0];
}
(async()=>{
 const main=await get('189067198552'), copy=await get('189088039000');
 for(const [label,n] of [['MAIN',main],['COPY',copy]]){
  let w720=0,oldList=0,oldExpr=0,thumbs=0;
  for(const f of n.files.nodes){ const c=f.body.content;
    w720+=(c.match(/width:\s*720(?!\d)/g)||[]).length;
    oldList+=(c.match(/1066, 1200, 1450/g)||[]).length;
    oldExpr+=(c.match(/width:\s*(featured_media|next_media)\.width/g)||[]).length;
  }
  console.log(label+' files='+n.files.nodes.length+' width720='+w720+' oldList1066='+oldList+' oldExpr='+oldExpr);
 }
})();
