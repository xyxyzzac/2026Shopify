const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQLERR "+JSON.stringify(j.errors).slice(0,800));return j.data;};
(async()=>{
 const p=await gql(`query{product(id:"gid://shopify/Product/15581384867928"){id title handle templateSuffix descriptionHtml status images(first:6){nodes{url}} variants(first:5){nodes{id title sku price compareAtPrice inventoryQuantity inventoryPolicy availableForSale}}}}`);
 const pr=p.data.product, d=pr.descriptionHtml;
 const cnt=(re)=>((d.match(re)||[]).length);
 const out={
  suffix:pr.templateSuffix, status:pr.status, handle:pr.handle,
  descChars:d.length,
  buvoraq:cnt(/buvoraq/gi),
  myshopline:cnt(/myshopline/gi),
  cdnImages:cnt(/cdn\.shopify\.com/g),
  keyFeatures:cnt(/Key features/g),
  itemBox:cnt(/In the box/g),
  guide:cnt(/Color &amp; Accessory Guide/g),
  care:cnt(/Need help with an order\?/g),
  emma:cnt(/>Emma</g), lucas:cnt(/>Lucas</g),
  shipPolicyLink:cnt(/\/policies\/shipping-policy/g),
  refundPolicyLink:cnt(/\/policies\/refund-policy/g),
  contactLink:cnt(/\/pages\/contact-us/g),
  has1017:cnt(/10\s*[–-]\s*17/g),
  has913:cnt(/9&ndash;13/g),
  has30day:cnt(/30 days after receiving/g),
  shipping_eur29:cnt(/\u20ac29\.00/g),
  variants:pr.variants.nodes.map(v=>({t:v.title,sku:v.sku,price:v.price,cmp:v.compareAtPrice,inv:v.inventoryQuantity,avail:v.availableForSale}))
 };
 // brightmas untouched check
 const b=await gql(`query{product(id:"gid://shopify/Product/15521516421208"){id templateSuffix descriptionHtml}}`);
 out.brightmas={suffix:b.data?b.data.product.templateSuffix:"?", descChars:b.data.product.descriptionHtml.length};
 // products with suffix 1to1-cam
 const q=await gql(`query{products(first:250,query:"template_suffix:1to1-cam"){nodes{handle templateSuffix}}}`);
 out.suffixOwners=q.products.nodes.map(x=>x.handle);
 console.log(JSON.stringify(out,null,1));
 fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/readback.json",JSON.stringify(out,null,1));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
