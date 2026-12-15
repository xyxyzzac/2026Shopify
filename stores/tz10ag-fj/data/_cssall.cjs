const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const q=(s)=>fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:s})}).then(r=>r.json());
(async()=>{
 let all=[],after=null;
 while(true){
  const j=await q(`query($after:String){theme(id:"gid://shopify/OnlineStoreTheme/189062381656"){files(first:100,after:$after){pageInfo{hasNextPage endCursor} nodes{filename body{__typename ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`);
  const f=j.data.theme.files; all=all.concat(f.nodes); if(!f.pageInfo.hasNextPage) break; after=f.pageInfo.endCursor;
 }
 const css=all.filter(x=>/\.css$/.test(x.filename));
 console.log("css files:",css.length);
 for(const c of css){
   let t=""; try{ t=await (await fetch(c.body.url)).text(); }catch(e){ console.log("ERR",c.filename,e.message); continue; }
   const strikes=(t.match(/line-through/g)||[]).length;
   const pil=(t.match(/hdt-product-info__list/g)||[]).length;
   if(strikes||pil){ console.log("==",c.filename,t.length,"strikes",strikes,"pil",pil); 
     const rules=t.split("}").filter(r=>/line-through/.test(r));
     for(const r of rules.slice(0,6)) console.log("   -", r.replace(/\s+/g," ").slice(0,180));
   }
 }
})();
