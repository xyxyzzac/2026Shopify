const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)console.log("GQLERR",JSON.stringify(j.errors).slice(0,400));return j;};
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
  const q=await gql(`query($q:String!){products(first:2,query:$q){nodes{id handle title status featuredImage{url width height} priceRangeV2{minVariantPrice{amount currencyCode}} compareAtPriceRange{maxVariantCompareAtPrice{amount}}}}}}`,{q:"handle:"+h});
  const p=q.data.products.nodes[0];
  if(!p){console.log("MISS",h);continue;}
  out.push({n:out.length+1,label,handle:p.handle,id:p.id,title:p.title,status:p.status,price:p.priceRangeV2.minVariantPrice.amount,cur:p.priceRangeV2.minVariantPrice.currencyCode,compare:p.compareAtPriceRange.maxVariantCompareAtPrice.amount,img:p.featuredImage?.url||null,imgW:p.featuredImage?.width,imgH:p.featuredImage?.height});
  console.log(out.length, label.padEnd(38), p.status, "|", p.handle, "|", p.priceRangeV2.minVariantPrice.amount, p.priceRangeV2.minVariantPrice.currencyCode, "| cmp", p.compareAtPriceRange.maxVariantCompareAtPrice.amount, "| img", p.featuredImage?p.featuredImage.width+"x"+p.featuredImage.height:"NO");
 }
 fs.writeFileSync("stores/tz10ag-fj/data/home-1to1/six-categories.json",JSON.stringify(out,null,1));
 console.log("WROTE six-categories.json", out.length);
})();
