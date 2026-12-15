const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const q=(s)=>fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:s})}).then(r=>r.json());
(async()=>{
 let all=[],after=null;
 while(true){
  const j=await q(`query($after:String){theme(id:"gid://shopify/OnlineStoreTheme/189062381656"){files(first:100,after:$after){pageInfo{hasNextPage endCursor} nodes{filename body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`);
  const f=j.data.theme.files; all=all.concat(f.nodes); if(!f.pageInfo.hasNextPage) break; after=f.pageInfo.endCursor;
 }
 console.log("files",all.length);
 for(const x of all){
  if(!/\.(css|liquid|js|json)$/.test(x.filename)) continue;
  let t=x.body.content;
  if(t==null && x.body.url){ try{ t=await (await fetch(x.body.url)).text(); }catch(e){ continue; } }
  if(!t) continue;
  if(t.includes("gmx-")){ console.log("HIT", x.filename, "gmx- count", (t.match(/gmx-/g)||[]).length); }
 }
})();
