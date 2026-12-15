const fs=require("fs");
const r=fs.readFileSync("stores/tz10ag-fj/data/policy-refund.txt","utf8").replace(/<[^>]+>/g," ");
const s=fs.readFileSync("stores/tz10ag-fj/data/policy-shipping.txt","utf8").replace(/<[^>]+>/g," ");
const cnt=(t,re)=>((t.match(re)||[]).length);
console.log("refund 30 days hits",cnt(r,/30\s*day/gi),"| 14 day",cnt(r,/14\s*(calendar\s*)?day/gi));
console.log("ship 10-17",cnt(s,/10\s*[–-]\s*17/g),"| 9-13",cnt(s,/9\s*[–-]\s*13/g));
const m=r.match(/[^.]{0,120}30\s*day[^.]{0,120}/gi); console.log(m&&m.slice(0,4));
// pages list for contact link
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
(async()=>{
 const q=async(g,v)=>{const x=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:g,variables:v||{}})});return (await x.json());};
 const p=await q(`query{pages(first:30){nodes{handle title isPublished}}}`);
 p.data.pages.nodes.forEach(n=>console.log("PAGE",n.handle,"|",n.title,"|",n.isPublished));
})();
