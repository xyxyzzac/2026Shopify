const fs=require("fs");
for(const k of ["brightmas","camera"]){
 const t=fs.readFileSync("stores/tz10ag-fj/data/live-"+k+"-v3.md","utf8");
 console.log("==========",k);
 const cnt=(s)=>t.split(s).length-1;
 for(const s of ["Before Purchase","warehouse","support@","8:00","2 hours","BALCONY CHRISTMAS MAGIC","LED DISPLAY LIGHTS","LIMITED OFFER","Shipped with in 24 hours","Worldwide delivery","Free returns","Secure payments","size","1x1m","6'7\"x6'7\"","Home"]) console.log("  ",JSON.stringify(s),cnt(s));
 const i=t.indexOf("privacy-policy");
 console.log("  privacy ctx:",JSON.stringify(t.slice(Math.max(0,i-120),i+80)));
 const j=t.indexOf("Add to cart");
 console.log("  ATC ctx:",JSON.stringify(t.slice(Math.max(0,j-400),j+200)));
}
