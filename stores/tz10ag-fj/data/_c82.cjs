const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
(async()=>{
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:'query{product(id:"gid://shopify/Product/15521516421208"){templateSuffix updatedAt descriptionHtml}}'})});
 const j=await r.json();
 const p=j.data.product, h=p.descriptionHtml||"";
 const s=h.indexOf('class="fb-clear"'), e=h.indexOf("fb-faq",s), b=h.slice(s,e);
 const c=(x)=>(b.match(x)||[]).length;
 console.log(JSON.stringify({suffix:p.templateSuffix,updatedAt:p.updatedAt,chars:h.length,
  h2:c(/<h2/g),img:c(/<img /g),newCdn:c(/warehouse-glomyx-a-2048/g),pill:c(/Limited Quantity/g),p:c(/<p>/g),
  oneCol:h.includes("grid-template-columns:1fr;gap:0;margin-top:40px;border:0"),
  contain:h.includes("object-fit:contain"),oldTwoCol:(h.match(/1fr 1fr;gap:0;margin-top:40px/g)||[]).length},null,1));
})();
