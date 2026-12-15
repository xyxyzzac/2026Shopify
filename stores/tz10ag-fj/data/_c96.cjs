const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const API="https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json";
const gql=async(q,v)=>{const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error(JSON.stringify(j.errors).slice(0,300));return j.data;};
const BM="gid://shopify/Product/15521516421208";
(async()=>{
 const cur=await gql(`query{product(id:"${BM}"){templateSuffix descriptionHtml}}`);
 const h0=cur.product.descriptionHtml;
 const re=/<img src="https:\/\/cdn\.shopify\.com\/[^"]*warehouse-glomyx-a-2048[^"]*"[^>]*>/;
 const m=h0.match(re); if(!m) throw new Error("找不到 A 图");
 const tag=m[0];
 if(!/loading="lazy"/.test(tag)) { console.log("已是 eager，无需改"); }
 const newTag=tag.replace('loading="lazy"','loading="eager" fetchpriority="high"');
 const h=h0.replace(tag,newTag);
 const w=await gql(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{templateSuffix updatedAt} userErrors{field message}}}`,{p:{id:BM,descriptionHtml:h}});
 console.log("UPDATE",JSON.stringify(w.productUpdate));
 const rb=await gql(`query{product(id:"${BM}"){templateSuffix updatedAt descriptionHtml}}`);
 const a=rb.product.descriptionHtml;
 console.log(JSON.stringify({suffix:rb.product.templateSuffix,updatedAt:rb.product.updatedAt,chars:a.length,eager:a.includes('loading="eager" fetchpriority="high"'),altKept:a.includes('alt="Glomyx warehouse clearance"'),eq:a===h},null,1));
})();
