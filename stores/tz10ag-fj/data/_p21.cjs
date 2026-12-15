const fs=require("fs"),crypto=require("crypto");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)console.log("GQLERR",JSON.stringify(j.errors).slice(0,500));return j;};
const strip=s=>s.replace(/^\/\*[\s\S]*?\*\/\s*/,"");
const hash=o=>crypto.createHash("sha256").update(JSON.stringify(o,null,1)).digest("hex").slice(0,12);
const six=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/home-1to1/six-categories.json","utf8"));
(async()=>{
 const p="stores/tz10ag-fj/data/home-1to1/index.v1.json";
 const sid="home_categories_1to1";
 const liquid=fs.readFileSync("stores/tz10ag-fj/data/home-1to1/home-categories.liquid","utf8");
 const d=await gql(`mutation($id:ID!,$name:String!){themeDuplicate(id:$id,name:$name){newTheme{id name role}}}`,{id:"gid://shopify/OnlineStoreTheme/189062381656",name:"home-cats-2026-11-28"});
 const nt=d.data?.themeDuplicate?.newTheme;
 if(!nt){console.log("DUP FAIL",JSON.stringify(d.data));return;}
 console.log("A1 duplicated ->",nt.id,"|",nt.name,"|",nt.role);
 const up=await gql(`mutation($themeId:ID!,$files:[OnlineStoreThemeFileInput!]!){themeFilesUpsert(themeId:$themeId,files:$files){userErrors{field message} upsertedThemeFiles{filename size}}}`,
  {themeId:nt.id,files:[
    {filename:"templates/index.json",body:{type:"TEXT",value:fs.readFileSync(p,"utf8")}},
    {filename:"sections/home-categories.liquid",body:{type:"TEXT",value:liquid}}
  ]});
 console.log("A2 userErrors",JSON.stringify(up.data?.themeFilesUpsert?.userErrors));
 console.log("A2 upserted",JSON.stringify(up.data?.themeFilesUpsert?.upsertedThemeFiles));
 const f=await gql(`query($id:ID!){theme(id:$id){id name role files(filenames:["templates/index.json"],first:1){nodes{filename size body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`,{id:nt.id});
 const node=f.data.theme.files.nodes[0];
 let raw=node.body?.content||await (await fetch(node.body.url)).text();
 const back=JSON.parse(strip(raw));
 const before=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/home-1to1/index.before.json","utf8"));
 const oldIds=before.order;
 console.log("B1 readback size",node.size,"| sections",Object.keys(back.sections).length,"| order",back.order.length);
 const ns=back.sections[sid];
 console.log("B2 type",ns?.type,"| blocks",ns?.block_order?.length,"| disabled",ns?.disabled,"| link_label",JSON.stringify(ns?.settings?.link_label),"| heading",JSON.stringify(ns?.settings?.heading));
 const hs=ns.block_order.map(k=>ns.blocks[k].settings.product);
 console.log("B3 handles",hs.join(","));
 console.log("B4 handles==six-categories",JSON.stringify(hs)===JSON.stringify(six.map(c=>c.handle)));
 const oldOrderBack=back.order.filter(x=>x!==sid);
 console.log("B5 old14 order unchanged",JSON.stringify(oldOrderBack)===JSON.stringify(oldIds));
 const changed=oldIds.filter(id=>hash(before.sections[id])!==hash(back.sections[id]));
 console.log("B6 old14 hash-changed",changed.length,changed.join(",")||"-");
 console.log("B7 new at index",back.order.indexOf(sid),"prev",back.order[back.order.indexOf(sid)-1],"next",back.order[back.order.indexOf(sid)+1]);
 const liq=await gql(`query($id:ID!){theme(id:$id){files(filenames:["sections/home-categories.liquid"],first:1){nodes{filename size}}}}`,{id:nt.id});
 console.log("B8 liquid readback",JSON.stringify(liq.data.theme.files.nodes[0]),"| local",Buffer.byteLength(liquid,"utf8"));
 const t=await gql(`query{themes(first:20){nodes{id name role updatedAt}}}`);
 console.log("THEMES"); t.data.themes.nodes.forEach(x=>console.log("  ",x.role.padEnd(11),x.id.split("/").pop(),"|",x.name,"|",x.updatedAt));
 fs.writeFileSync("stores/tz10ag-fj/data/home-1to1/exec-result.json",JSON.stringify({newGid:nt.id,name:nt.name,upsert:up.data.themeFilesUpsert,readback:{sections:Object.keys(back.sections).length,blocks:ns.block_order.length,handlesMatch:JSON.stringify(hs)===JSON.stringify(six.map(c=>c.handle)),oldOrderUnchanged:JSON.stringify(oldOrderBack)===JSON.stringify(oldIds),oldSectionsChanged:changed}},null,1));
 console.log("PREVIEW https://glomyx.com/?preview_theme_id="+nt.id.split("/").pop());
})();
