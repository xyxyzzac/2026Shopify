const fs=require("fs");
const token=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8")).access_token;
async function gql(q){
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json",{method:"POST",headers:{"Content-Type":"application/json","X-Shopify-Access-Token":token},body:JSON.stringify({query:q})});
 return r.json();
}
(async()=>{
const j=await gql(`query{theme(id:"gid://shopify/OnlineStoreTheme/189062381656"){files(filenames:["assets/base.css"],first:1){nodes{body{__typename ... on OnlineStoreThemeFileBodyText{content} ... on OnlineStoreThemeFileBodyUrl{url}}}}}}`);
const b=j.data.theme.files.nodes[0].body;
let c = b.content || await (await fetch(b.url)).text();
fs.writeFileSync("stores/tz10ag-fj/data/base.css",c);
const rules=c.split("}");
const hits=rules.filter(r=>/hdt-product-info__list/.test(r));
console.log("rules with hdt-product-info__list:",hits.length);
for(const h of hits.slice(0,12)) console.log("  *", h.replace(/\s+/g," ").slice(0,240));
const anyStrike=rules.filter(r=>/line-through/.test(r));
console.log("total line-through rules in base.css:", anyStrike.length);
for(const h of anyStrike) console.log("  -", h.replace(/\s+/g," ").slice(0,200));
})();
