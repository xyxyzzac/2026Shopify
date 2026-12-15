const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)console.log("GQLERR",JSON.stringify(j.errors).slice(0,300));return j;};
const map=[
 ["diy-led-pixel-curtain-lights","DIY LED Pixel Curtain Lights"],
 ["christmas","Custom LED Car Display"],
 ["glowlume-lights","Christmas Tree LED Lights"],
 ["merryglow-christmas-sky-projector-220307684601","Christmas Sky Projector"],
 ["brightmas-smart-balcony-lights","Smart Balcony Lights"],
 ["glomyx-e2-84-a2-smart-animated-christmas-balcony-lights","Smart Animated Christmas Balcony Lights"],
];
(async()=>{
 const out=[];
 for(const [h,label] of map){
  const q=await gql(`query($h:String!){product(handle:$h){id handle title status priceRangeV2{minVariantPrice{amount currencyCode}} compareAtPriceRange{maxVariantCompareAtPrice{amount}} featuredImage{url width height}}}`,{h});
  const p=q.data.product;
  out.push({handle:h,label,id:p.id,title:p.title,status:p.status,img:p.featuredImage?.url||null,price:p.priceRangeV2.minVariantPrice.amount,cur:p.priceRangeV2.minVariantPrice.currencyCode,compare:p.compareAtPriceRange.maxVariantCompareAtPrice.amount});
  console.log(label.padEnd(36), p.status, "|", p.handle, "| img", p.featuredImage?"y":"NO", "|", p.priceRangeV2.minVariantPrice.amount, p.priceRangeV2.minVariantPrice.currencyCode);
 }
 fs.writeFileSync("stores/tz10ag-fj/data/home-1to1/six-categories.json",JSON.stringify(out,null,1));
})();
