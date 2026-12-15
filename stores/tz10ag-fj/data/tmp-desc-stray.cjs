const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
(async()=>{
const q=`{productByIdentifier(identifier:{handle:"brightmas-smart-balcony-lights"}){descriptionHtml}}`;
const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':T},body:JSON.stringify({query:q})});
const d=(await r.json()).data.productByIdentifier.descriptionHtml;
const opens=(d.match(/<div\b/g)||[]).length, closes=(d.match(/<\/div>/g)||[]).length;
console.log('divs open',opens,'close',closes,'balance',opens-closes);
const start=d.indexOf('<div class="fb-clear">');
// walk to find matching close for the stray div
let i=start, depth=0, end=-1;
const re=/<div\b|<\/div>/g; re.lastIndex=start;
let m;
while((m=re.exec(d))){ if(m[0]==='</div>'){depth--; if(depth===0){end=m.index+m[0].length;break;}} else {depth++;} }
console.log('stray div spans',start,'to',end,'len',end-start);
console.log('stray content starts:',d.slice(start,start+160));
console.log('...stray end context:',d.slice(end-120,end+200));
})();
