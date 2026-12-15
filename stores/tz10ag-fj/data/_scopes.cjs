const fs=require("fs");
const tok=JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json","utf8"));
console.log("keys",Object.keys(tok));
const t=tok.access_token;
(async()=>{
 const r=await fetch("https://tz10ag-fj.myshopify.com/admin/oauth/access_scopes.json",{headers:{"X-Shopify-Access-Token":t}});
 console.log("scopes status",r.status);
 console.log(JSON.stringify(await r.json()).slice(0,800));
})();
