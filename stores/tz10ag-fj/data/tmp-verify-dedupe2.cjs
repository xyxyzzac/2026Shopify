const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const names=['product.1to1-motor.json','product.1to1-curtain.json','product.1to1-glow.json','product.1to1-xmas.json','product.1to1-proj.json','product.1to1.json','product.1to1-cam.json'];
const q=`query($names:[String!]!){theme(id:"gid://shopify/OnlineStoreTheme/189095772248"){files(first:250,filenames:$names){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}`;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:{names}})});const j=await r.json();
if(j.errors){console.log(JSON.stringify(j.errors));return;}
for(const f of j.data.theme.files.nodes){const s=f.body.content;
const c=x=>(s.match(x)||[]).length;
let bo=0;try{bo=JSON.parse(s).order.length}catch(e){}
console.log(f.filename, 'size='+f.size, 'order='+bo, 'ships='+c(/Ships within/g), '48h='+c(/48 hours/g), '3bd='+c(/(?<![0-9–-])3 business days/g), '2days='+c(/\b2 days\b/g), 'worldwideDel='+c(/Worldwide delivery/g), 'worldwideShip='+c(/Worldwide shipping/g), 'ret30='+c(/30-day returns/g));
}})();
