const fs=require("fs");
if(!process.argv.includes("--allow-mutations")){console.log("DRY");process.exit(0);}
const t=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q,v){const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":t},body:JSON.stringify({query:q,variables:v})});return await r.json();}
const EN="\u2013";
const P=[
 {id:"A",q:"Q3 Which European countries do you ship to?",
  find:"<strong>Q3 Which European countries do you ship to?</strong><p>We ship to most European countries. The available destination list is shown at checkout.</p>",
  repl:"<strong>Q3 Where do you ship to?</strong><p>We ship worldwide. The exact list of destination countries available is shown at checkout, and shipping charges are calculated and displayed at checkout before you pay.</p>"},
 {id:"B",q:"Q4 How long does delivery take?",
  find:`<strong>Q4 How long does delivery take?</strong><p>Orders are normally dispatched within 2${EN}5 working days after payment. Delivery to the EU normally takes 7${EN}14 working days after dispatch; customs checks may add time.</p>`,
  repl:`<strong>Q4 How long does delivery take?</strong><p>Orders are processed within 3 business days after payment is confirmed. Delivery times are counted from dispatch: Europe, UK 9${EN}13 business days; Canada, USA, EU 9${EN}14 business days; Australia, New Zealand 10${EN}18 business days; Mexico, Central America, South America 15${EN}30 business days; rest of the world 15${EN}30 business days. This does not include our 3 business days processing time.</p>`},
 {id:"C",q:"Q2 What if my parcel arrives damaged?",
  find:`<strong>Q2 What if my parcel arrives damaged?</strong><p>Please contact us within 48 hours of delivery and include clear photos of the parcel and item. Our support team will review the case and help with the next steps.</p>`,
  repl:`<strong>Q2 What if my parcel arrives damaged?</strong><p>If your order arrives damaged, defective or incorrect, please contact us within a reasonable time (we recommend within 7 days of delivery) at support@glomyx.com with your order number and photos. Once we have verified the issue, you can choose between a replacement and a refund. We will not require you to return the item unless we ask you to, and in that case we will cover the return shipping cost.</p>`},
 {id:"D",q:"Q4 How long does a refund take?",
  find:`<strong>Q4 How long does a refund take?</strong><p>After an approved return is received and checked, the refund is sent to the original payment method. Your bank or payment provider may need additional processing time.</p>`,
  repl:`<strong>Q4 How long does a refund take?</strong><p>After we receive and inspect your return, we will notify you by email. If your return is approved, we will refund the price you paid for the goods (and the standard delivery cost, where you exercised your right of withdrawal) within 10 business days after we receive the returned goods. Your bank may take an additional 3${EN}5 business days to post the refund to your account. If we approve a refund without requiring you to return the goods, we will process the refund within 5${EN}7 business days after approval, plus 3${EN}5 business days for your bank to post it.</p>`}
];
(async()=>{
let h=fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/desc-readback.html","utf8");
const log=[];
for(const p of P){
 const n=h.split(p.find).length-1;
 if(n!==1){console.log("ABORT: find count",p.id,n);process.exit(1);}
 h=h.replace(p.find,p.repl); log.push({id:p.id,q:p.q,ok:true});
}
// residual checks
const resid=["2\u20135 working days","7\u201314","most European countries","48 hours of delivery"];
for(const r of resid){ const n=h.split(r).length-1; console.log("residual",JSON.stringify(r),n); if(n!==0){console.log("ABORT residual");process.exit(1);} }
const rr=await gql(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id descriptionHtml updatedAt} userErrors{field message}}}`,{p:{id:"gid://shopify/Product/15521516421208",descriptionHtml:h}});
const pr=rr.data.productUpdate;
console.log("errors:",JSON.stringify(pr.userErrors));
const back=pr.product.descriptionHtml;
fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/desc-readback-v2.html",back);
console.log("new len:",back.length);
for(const k of ["Where do you ship to","We ship worldwide","3 business days after payment is confirmed","9\u201313 business days","does not include our 3 business days","without requiring you to return the goods","We will not require you to return the item"]) console.log("  has",JSON.stringify(k),back.split(k).length-1);
fs.writeFileSync("stores/tz10ag-fj/data/desc-1to1/policy-replace-log.json",JSON.stringify(log,null,1));
})();
