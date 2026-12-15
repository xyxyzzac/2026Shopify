const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const plan=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/theme-rename-plan.json","utf8")).filter(p=>p.newName&&!p.skip);
async function gql(q,v){
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:q,variables:v})});
 return r.json();
}
const M=`mutation($id:ID!,$name:String!){themeUpdate(id:$id,input:{name:$name}){theme{id name role} userErrors{field message}}}`;
(async()=>{
const log=[];
for(const p of plan){
  const nn="ZZ-作废-"+p.name+"-11-28";
  if(nn.length>50){ log.push({id:p.id,oldName:p.name,skipped:"name>50",len:nn.length}); continue; }
  const res=await gql(M,{id:"gid://shopify/OnlineStoreTheme/"+p.id,name:nn});
  const t=res.data&&res.data.themeUpdate;
  const ok=!!(t&&t.theme&&t.theme.name===nn);
  log.push({id:p.id,oldName:p.name,newName:nn,len:nn.length,ok,userErrors:t?t.userErrors:null,errors:res.errors||null});
  console.log((ok?"OK ":"FAIL ")+p.id+" len="+nn.length+" "+nn+(ok?"":" "+(t?JSON.stringify(t.userErrors):JSON.stringify(res.errors)).slice(0,120)));
  await new Promise(r=>setTimeout(r,350));
}
fs.writeFileSync("stores/tz10ag-fj/data/theme-rename-result.json",JSON.stringify(log,null,1));
const after=await gql(`query{themes(first:50){nodes{id name role}}}`);
fs.writeFileSync("stores/tz10ag-fj/data/themes-after-rename.json",JSON.stringify(after,null,1));
console.log("--- readback ---");
for(const t of after.data.themes.nodes) console.log(t.id.split("/").pop(), t.role, t.name);
console.log("ok",log.filter(l=>l.ok).length,"/",log.length);
})();
