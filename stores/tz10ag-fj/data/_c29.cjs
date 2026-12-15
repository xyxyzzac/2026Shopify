const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)throw new Error("GQLERR "+JSON.stringify(j.errors).slice(0,400));return j.data;};
(async()=>{
 const names=["assets/theme.css","assets/base.css"];
 for(const nm of names){
  const q=await gql(`query($id:ID!){theme(id:$id){files(filenames:["${nm}"],first:1){nodes{filename size body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`,{id:"gid://shopify/OnlineStoreTheme/189067198552"});
  const n=q.theme.files.nodes[0];
  const css=n.body.content||await (await fetch(n.body.url)).text();
  const f="stores/tz10ag-fj/data/cam-1to1/"+nm.replace("assets/","");
  fs.writeFileSync(f,css);
  const re=/text-decoration\s*:\s*line-through/g; let m,c=0;
  while((m=re.exec(css))){ c++; if(c<=8){ const st=css.lastIndexOf("{",m.index); const selStart=Math.max(0,css.lastIndexOf("}",st)+1); console.log(nm,"| RULE:",css.slice(selStart,st+1).replace(/\s+/g," ").slice(-220)); } }
  console.log(nm,css.length,"chars | line-through rules:",c);
 }
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
