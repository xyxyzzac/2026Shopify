const https = require('node:https');
function get(url, depth=0){return new Promise((res,rej)=>{https.get(url,{headers:{'user-agent':'Mozilla/5.0 ops-readonly'}},r=>{
 if([301,302,307,308].includes(r.statusCode)&&r.headers.location&&depth<5){r.resume();return res(get(new URL(r.headers.location,url).toString(),depth+1));}
 let d='';r.on('data',c=>d+=c);r.on('end',()=>res({status:r.statusCode,body:d}));}).on('error',rej);});}
(async()=>{
 const h='fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants';
 const r=await get('https://wardrobeclear.com/products/'+h+'.js');
 const p=JSON.parse(r.body);
 const desc=(p.description||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
 const cols=[...new Set(p.variants.map(v=>v.option1))];
 const sizes=[...new Set(p.variants.map(v=>v.option2))];
 console.log('title=',p.title);
 console.log('variants=',p.variants.length,'colors=',cols.length,'sizes=',sizes.length,JSON.stringify(sizes));
 console.log('desc_len_chars=',desc.length);
 for(const kw of ['2-pack','4-pack','two-pack','four-pack','Leopard','XXS','XS through','options']){
   const idx=[];let i=-1;while((i=desc.toLowerCase().indexOf(kw.toLowerCase(),i+1))!==-1)idx.push(i);
   console.log('KW',kw,'hits=',idx.length, idx.slice(0,3).map(i=>'…'+desc.slice(Math.max(0,i-60),i+70)+'…').join(' | '));
 }
 console.log('color_values=',JSON.stringify(cols,null,0));
})();
