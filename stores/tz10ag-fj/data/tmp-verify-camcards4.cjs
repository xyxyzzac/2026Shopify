const fs=require('fs');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8'));const G=T.access_token;
const q=`query{productByHandle(handle:"glomyx-4k-64mp-flip-screen-digital-camera"){descriptionHtml}}`;
(async()=>{const r=await fetch('https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':G},body:JSON.stringify({query:q})});const j=await r.json();const d=j.data.productByHandle.descriptionHtml;
const i=d.indexOf('gmx-camx');const seg=d.slice(i,i+1400);
console.log(seg.replace(/></g,'>\n<').split('\n').filter(l=>/card|Shipp|Chat|Secure|urn/i.test(l)).join('\n'));
})();
