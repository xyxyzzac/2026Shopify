const fs=require('fs');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const url='https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const call=async(q,v)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q,variables:v||{}})});return r.json();};
(async()=>{
 const f=await call('query($id:ID!){ theme(id:$id){ files(first:2,filenames:["assets/base.css","templates/product.1to1-glow.json"]){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}} } }',{id:'gid://shopify/OnlineStoreTheme/189095772248'});
 const css=f.data.theme.files.nodes.find(n=>n.filename==='assets/base.css').body.content;
 console.log('base.css size=',css.length,'749media=',(css.match(/max-width:\s*749px/g)||[]).length,'16px=',(css.match(/font-size:16px/g)||[]).length,'48px=',(css.match(/min-height:48px/g)||[]).length);
 const gi=css.lastIndexOf('max-width: 749px'); console.log('MOBILE BLOCK TAIL:', css.slice(gi, gi+240).replace(/\s+/g,' '));
 const g=f.data.theme.files.nodes.find(n=>n.filename.includes('glow')).body.content;
 console.log('glow tpl has line-through:',g.includes('line-through'),'| was=9000:',g.includes('9000'),'| 5998:',g.includes('5998'));
 const hs=['glomyx-motor-scent','diy-led-pixel-curtain-lights','glowlume-lights','christmas','brightmas-smart-balcony-lights'];
 for(const h of hs){
  const p=await call('query($h:String!){ productByHandle(handle:$h){ descriptionHtml } }',{h});
  const d=p.data.productByHandle.descriptionHtml;
  const c=(re)=>(d.match(re)||[]).length;
  console.log(h.slice(0,30).padEnd(32),'len='+String(d.length).padEnd(7),'749media='+c(/max-width:\s*749px/g),'767media='+c(/max-width:\s*767px/g),'scopedDiv='+(d.includes('gmx-d1to1')?1:0),'h2='+c(/<h2/g));
 }
})();
