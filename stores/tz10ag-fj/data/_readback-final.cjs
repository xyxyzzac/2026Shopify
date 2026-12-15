const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const q=`query{ product(id:"gid://shopify/Product/15521516421208"){ id title handle templateSuffix descriptionHtml options{name values} variants(first:10){nodes{id title sku price compareAtPrice inventoryQuantity inventoryPolicy availableForSale}}} product2: product(id:"gid://shopify/Product/15581384867928"){ id title templateSuffix descriptionHtml variants(first:10){nodes{id title sku price compareAtPrice inventoryQuantity inventoryPolicy availableForSale}}} }`;
(async()=>{
const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:q})});
const j=await r.json();
if(j.errors) { console.error(JSON.stringify(j.errors)); process.exit(1); }
const p=j.data.product, c=j.data.product2;
fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-description-final.html", p.descriptionHtml);
fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/camera-description-final.html", c.descriptionHtml);
const strip=h=>h.replace(/<[^>]+>/g," ").replace(/&[a-z]+;/g," ").replace(/\s+/g," ");
const out={brightmas:{title:p.title,handle:p.handle,suffix:p.templateSuffix,htmlLen:p.descriptionHtml.length,textLen:strip(p.descriptionHtml).length,options:p.options,hasWorldwide:/We ship worldwide/.test(p.descriptionHtml),has3bd:/3 business days after payment is confirmed/.test(p.descriptionHtml),has9_13:/9–13 business days/.test(p.descriptionHtml),oldResidual:["2–5 working days","7–14 working days","most European countries","48 hours of delivery"].filter(s=>p.descriptionHtml.includes(s))},camera:{title:c.title,suffix:c.templateSuffix,htmlLen:c.descriptionHtml.length,hasShipReturns:/shipping|returns|refund/i.test(c.descriptionHtml),variants:c.variants.nodes.map(v=>({t:v.title,sku:v.sku,p:v.price,c:v.compareAtPrice,q:v.inventoryQuantity,pol:v.inventoryPolicy,avail:v.availableForSale}))}};
out.brightmas.variants=p.variants.nodes.map(v=>({t:v.title,sku:v.sku,p:v.price,c:v.compareAtPrice,q:v.inventoryQuantity,pol:v.inventoryPolicy,avail:v.availableForSale}));
fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/readback-final.json",JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1));
})();

