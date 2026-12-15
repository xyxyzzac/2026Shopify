const fs=require("fs");
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
(async()=>{
const Q=`query{products(first:12, sortKey:UPDATED_AT, reverse:true){nodes{id handle title templateSuffix status}}}`;
const r=await gql(Q);
for(const p of r.data.products.nodes) console.log(p.templateSuffix?p.templateSuffix:"(default)", p.status, p.handle);
const d=await gql(`query($id:ID!){product(id:$id){descriptionHtml}}`,{id:"gid://shopify/Product/15521516421208"});
const h=d.data.product.descriptionHtml;
const cnt=(s)=>h.split(s).length-1;
console.log("\nDESC readback chars:",h.length);
for(const k of ["BALCONY CHRISTMAS MAGIC","Frequently Asked","Before Purchase","After Purchase","warehouse","8:00–20:30","support@","{{","{%","<img","<script","<style"]){
 console.log("  ",JSON.stringify(k),"x",cnt(k));
}
console.log("  bdzuml:",cnt("bdzuml"),"| demo:",cnt("demo"));
fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/desc-readback.html",h);
})();
