const fs=require("fs");
const ts=Date.now();
async function get(u){const r=await fetch("https://r.jina.ai/"+u,{headers:{"X-Return-Format":"markdown"}});const t=await r.text();return {code:r.status,t};}
(async()=>{
const targets=[["brightmas","https://glomyx.com/products/brightmas-smart-balcony-lights?v="+ts],["camera","https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?v="+ts]];
for(const [k,u] of targets){
 const {code,t}=await get(u);
 fs.writeFileSync("stores/tz10ag-fj/data/live-"+k+"-v3.md",t);
 console.log("==",k,"HTTP",code,"len",t.length);
 const cnt=(s)=>t.split(s).length-1;
 for(const s of ["Regular price","Sale price","Unit price","% OFF","Description","Additional Information","People Also Bought","Recently Viewed","Add to Wishlist","Add to Compare","Buy now","€159,99","€142,00","€139,90","€29,99","€36,90","Add to cart","I18n Error","privacy-policy","Christmas"]) console.log("   ",JSON.stringify(s),cnt(s));
}
})();
