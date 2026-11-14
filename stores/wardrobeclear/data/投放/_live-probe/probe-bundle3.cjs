
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36";
const urls=[
 "https://wardrobeclear.com/wpm/b7c8e7afaw45178ba9pf12000acme993a4d3m.js",
 "https://wardrobeclear.com/cdn/wpm/b7c8e7afaw45178ba9pf12000acme993a4d3m.js",
 "https://extensions.shopifycdn.com/cdn/shopifycloud/web-pixels-manager/pixels/2918809833/22e92c2ad45662f435e4801458fb78cc.js",
 "https://extensions.shopifycdn.com/cdn/shopifycloud/web-pixels-manager/pixels/2918809833/22e92c2ad45662f435e4801458fb78cc/m.js",
 "https://extensions.shopifycdn.com/cdn/shopifycloud/web-pixels-manager/pixels/4383523/2918809833/22e92c2ad45662f435e4801458fb78cc.js"
];
(async()=>{
 for(const u of urls){
  try{
   const r=await fetch(u,{headers:{"User-Agent":UA}});
   const t=await r.text();
   console.log(r.status+" "+t.length+"  "+u);
   if(r.status===200 && t.length>500){
     for(const kw of ["analytics.tiktok","ttq","tiktok","pixels/","apiClientId"]){
       const n=(t.match(new RegExp(kw,"gi"))||[]).length;
       if(n) {
         console.log("   "+kw+"="+n);
         const i=t.indexOf(kw); console.log("     ctx: "+t.slice(Math.max(0,i-160),i+240).replace(/\s+/g," "));
       }
     }
   }
  }catch(e){console.log("ERR "+u+" "+e.message);}
 }
})();
