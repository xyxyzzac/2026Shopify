const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
const gql=async(q,v)=>{const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":tok},body:JSON.stringify({query:q,variables:v||{}})});const j=await r.json();if(j.errors)console.log("GQLERR",JSON.stringify(j.errors).slice(0,400));return j;};
const six=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/home-1to1/six-categories.json","utf8"));
(async()=>{
 const f=await gql(`query{theme(id:"gid://shopify/OnlineStoreTheme/189062381656"){files(filenames:["templates/index.json"],first:1){nodes{body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`);
 const b=f.data.theme.files.nodes[0].body;
 let raw=b.content||await (await fetch(b.url)).text();
 const before=raw;
 raw=raw.replace(/^\/\*[\s\S]*?\*\/\s*/,"");
 const j=JSON.parse(raw);
 fs.writeFileSync("stores/tz10ag-fj/data/home-1to1/index.before.json",JSON.stringify(j,null,1));
 const orderBefore=j.order.slice();
 const sid="home_categories_"+"1to1";
 const blocks={}; const blockOrder=[];
 six.forEach((c,i)=>{ const bid="cat_"+String(i+1); blocks[bid]={type:"category",settings:{product:c.handle,title:"",image:""}}; blockOrder.push(bid); });
 j.sections[sid]={type:"home-categories",blocks,block_order:blockOrder,settings:{heading:"Christmas promotion",link_label:"View more",link:"/collections/christmas-promotion",padding_top:40,padding_bottom:40},disabled:false};
 const idx=j.order.indexOf("hero_image_ML3hHK");
 j.order.splice(idx+1,0,sid);
 fs.writeFileSync("stores/tz10ag-fj/data/home-1to1/index.v1.json",JSON.stringify(j,null,1));
 // assertions
 const back=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/home-1to1/index.v1.json","utf8"));
 console.log("sections_before",Object.keys(JSON.parse(raw).sections).length,"order_before",orderBefore.length);
 console.log("sections_after",Object.keys(back.sections).length,"order_after",back.order.length);
 console.log("inserted_at",back.order.indexOf(sid),"prev",back.order[back.order.indexOf(sid)-1],"next",back.order[back.order.indexOf(sid)+1]);
 const oldIds=orderBefore.filter(x=>x!==sid);
 const same=JSON.stringify(oldIds)===JSON.stringify(back.order.filter(x=>x!==sid));
 console.log("old_order_unchanged",same);
 let diff=0; for(const id of orderBefore){ if(JSON.stringify(JSON.parse(raw).sections[id])!==JSON.stringify(back.sections[id])) {diff++;console.log("CHANGED",id);} }
 console.log("old_sections_modified",diff);
 console.log("new_section_blocks",back.sections[sid].block_order.length, back.sections[sid].block_order.map(k=>back.sections[sid].blocks[k].settings.product).join(","));
 const bytes=fs.statSync("stores/tz10ag-fj/data/home-1to1/index.v1.json").size;
 const liq=fs.statSync("stores/tz10ag-fj/data/home-1to1/home-categories.liquid").size;
 console.log("index.v1.json",bytes,"B | home-categories.liquid",liq,"B");
})();
