
const fs=require("node:fs");
for (const f of ["stores/wardrobeclear/data/店铺/pixel-check/home.html","stores/wardrobeclear/data/店铺/pixel-check/cart.html"]) {
  try{
    const h=fs.readFileSync(f,"utf8");
    const m=h.match(/webPixelsConfigList:\s*(\[[\s\S]*?\]),\s*isMerchantRequest/);
    console.log("\n===== "+f+" bytes="+h.length+" =====");
    if(m){
      const arr=JSON.parse(m[1]);
      console.log("pixels="+arr.length);
      for(const p of arr) console.log(JSON.stringify({id:p.id,type:p.type,apiClientId:p.apiClientId,config:p.configuration,use:p.privacyPurposes,sharing:p.dataSharingState}));
    } else {
      const i=h.indexOf("webPixelsConfigList");
      console.log("no config list; idx="+i);
      if(i!==-1) console.log(h.slice(i, i+1200));
    }
    for(const kw of ["analytics.tiktok","ttq","shopify-custom-pixel","web-pixels-manager"]){
      console.log("  "+kw+": "+((h.match(new RegExp(kw,"g"))||[]).length));
    }
  }catch(e){console.log("ERR "+f+" "+e.message);}
}
