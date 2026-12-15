const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const IDS=["188211855448","188255174744","188964012120","189060284504","189060415576","189061070936","189061136472","189061333080","189061365848","189061595224"];
async function gql(q,v){
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:q,variables:v})});
 return r.json();
}
(async()=>{
const before=await gql(`query{themes(first:50){nodes{id name role}}}`);
fs.writeFileSync("stores/tz10ag-fj/data/themes-before-rename.json",JSON.stringify(before,null,1));
const map={};
for(const t of before.data.themes.nodes) map[t.id.split("/").pop()]=t;
const plan=[];
for(const id of IDS){
  const t=map[id];
  if(!t){ plan.push({id, missing:true}); continue; }
  if(t.name.startsWith("ZZ-作废-")){ plan.push({id,name:t.name, skip:"already"}); continue; }
  if(t.role==="MAIN"){ plan.push({id,name:t.name, skip:"MAIN-not-touched"}); continue; }
  plan.push({id,name:t.name,newName:"ZZ-作废-"+t.name+"-2026-11-28", role:t.role});
}
fs.writeFileSync("stores/tz10ag-fj/data/theme-rename-plan.json",JSON.stringify(plan,null,1));
console.log(JSON.stringify(plan,null,1));
})();
