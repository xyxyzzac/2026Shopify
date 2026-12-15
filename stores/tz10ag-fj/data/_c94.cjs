const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const API="https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json";
const gql=async(q,v)=>{const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error(JSON.stringify(j.errors).slice(0,300));return j.data;};
const BM="gid://shopify/Product/15521516421208";
const OLD="#festive-balcony .fb-clear{display:block;margin-top:40px;border:0;border-radius:0;overflow:visible;background:transparent}";
const NEW="#festive-balcony .fb-clear{display:block;margin-top:40px;margin-left:calc(50% - 50vw);margin-right:calc(50% - 50vw);width:auto;border:0;border-radius:0;overflow:visible;background:transparent}";
(async()=>{
 const cur=await gql(`query{product(id:"${BM}"){templateSuffix descriptionHtml}}`);
 const h0=cur.product.descriptionHtml;
 if(h0.split(OLD).length-1!==1) throw new Error("锚点命中异常");
 const h=h0.replace(OLD,NEW);
 const w=await gql(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{templateSuffix updatedAt} userErrors{field message}}}`,{p:{id:BM,descriptionHtml:h}});
 console.log("UPDATE",JSON.stringify(w.productUpdate));
 const rb=await gql(`query{product(id:"${BM}"){templateSuffix updatedAt descriptionHtml}}`);
 const a=rb.product.descriptionHtml;
 console.log(JSON.stringify({suffix:rb.product.templateSuffix,updatedAt:rb.product.updatedAt,chars:a.length,bleed:a.includes("margin-left:calc(50% - 50vw)"),eq:a===h},null,1));
 fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/brightmas-desc-after-bleed.html",a);
})();
