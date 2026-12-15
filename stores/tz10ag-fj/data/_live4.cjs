const fs=require("fs");
const ts=Date.now();
async function get(u){const r=await fetch("https://r.jina.ai/"+u,{headers:{"X-Return-Format":"markdown"}});return {code:r.status,t:await r.text()};}
(async()=>{
const targets=[["brightmas","https://glomyx.com/products/brightmas-smart-balcony-lights?",],
                ["camera","https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?"]];
for(const [k,base] of targets){
 const {code,t}=await get(base+"v="+ts);
 fs.writeFileSync("stores/tz10ag-fj/data/live-"+k+"-v4.md",t);
 const c=(s)=>t.split(s).length-1;
 console.log("==",k,"HTTP",code,"len",t.length);
 const checks={ "Regular price":0,"Sale price":0,"Unit price":0,"% OFF":0,"Additional Information":0,"People Also Bought":0,"Recently Viewed":0,"Add to Wishlist":0,"I18n Error":0,"most European countries":0,"2–5 working days":0,"7–14 working days":0 };
 for(const k2 of Object.keys(checks)) process.stdout.write(k2+"="+c(k2)+" ");
 console.log();
 for(const k2 of ["We ship worldwide","3 business days after payment is confirmed","9–13 business days","€159,99","€142,00","€29,99","€36,90","Add to cart","Buy it now","Free returns"]) console.log("   ",JSON.stringify(k2),c(k2));
}
})();
