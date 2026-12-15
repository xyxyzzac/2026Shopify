const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)console.log("GQLERR",JSON.stringify(j.errors).slice(0,400));return j;};
const html=fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-description-support.html","utf8");
const PID="gid://shopify/Product/15521516421208";
(async()=>{
 const m=await gql(`mutation($product:ProductUpdateInput!){productUpdate(product:$product){product{id updatedAt descriptionHtml} userErrors{field message}}}`,{product:{id:PID,descriptionHtml:html}});
 const r=m.data?.productUpdate;
 console.log("userErrors",JSON.stringify(r?.userErrors));
 if(!r||r.userErrors.length){ console.log("ABORT"); return; }
 const d=r.product.descriptionHtml;
 const chk={chars:d.length,cdn:(d.match(/cdn\.shopify\.com/g)||[]).length,myshopline:(d.match(/myshopline/g)||[]).length,
  hoursFri:(d.match(/Mon – Fri : 09:00 AM – 18:00 PM/g)||[]).length,hoursWeekend:(d.match(/Weekend : 09:00 AM – 17:00 PM/g)||[]).length,
  oldHours:(d.match(/8:00 AM to 8:30 PM/g)||[]).length,emmaName:(d.match(/>Emma</g)||[]).length,lucasName:(d.match(/>Lucas</g)||[]).length,
  shipWorldwide:(d.match(/We ship worldwide/g)||[]).length,proc3:(d.match(/3 business days after payment is confirmed/g)||[]).length,
  eta913:(d.match(/9–13 business days/g)||[]).length,faqQ5:(d.match(/Q5 Tracking shows delivered/g)||[]).length};
 console.log("readback",JSON.stringify(chk,null,1));
 fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/support-readback.json",JSON.stringify({checks:chk,chars:d.length,html:d},null,1));
})();
