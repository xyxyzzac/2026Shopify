
const fs=require("node:fs");
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36";
const hv="7c8e7afaw45178ba9pf12000acme993a4d3";
const px="2918809833", sv="22e92c2ad45662f435e4801458fb78cc";
const urls=[
 "https://wardrobeclear.com/wpm@"+hv+"/web-pixel-"+px+"@"+sv+"/sandbox/worker.m.js",
 "https://wardrobeclear.com/wpm@"+hv+"/"+px+"/web-pixel-"+px+"@"+sv+"/sandbox/worker.m.js",
 "https://wardrobeclear.com/wpm@"+hv+"/web-pixel-"+px+"@"+sv+"/sandbox/worker.l.js"
];
(async()=>{
 for(const u of urls){
  try{
   const r=await fetch(u,{headers:{"User-Agent":UA}});
   const t=await r.text();
   console.log(r.status+" "+t.length+" "+u);
   if(r.status===200){
     fs.writeFileSync("stores/wardrobeclear/data/投放/_live-probe/pixel-worker-"+px+".js",t);
     for(const kw of ["analytics.tiktok","ttq","tiktok","pixelCode","DBS9BFJC77U80KC0LM40"]){
       const n=(t.match(new RegExp(kw,"gi"))||[]).length;
       console.log("   "+kw+"="+n);
       if(n){const i=t.indexOf(kw);console.log("     ctx: "+t.slice(Math.max(0,i-200),i+300).replace(/\s+/g," "));}
     }
     break;
   }
  }catch(e){console.log("ERR "+u+" "+e.message);}
 }
})();
