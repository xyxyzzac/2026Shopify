
const fs=require("node:fs");
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const hv="7c8e7afaw45178ba9pf12000acme993a4d3", px="2918809833", sv="22e92c2ad45662f435e4801458fb78cc";
const base="https://wardrobeclear.com";
const urls=[
 base+"/wpm@"+hv+"/web-pixel-"+px+"@"+sv+"/sandbox/worker.m.js",
 base+"/wpm@"+hv+"/web-pixel-"+px+"@"+sv+"/sandbox/worker.modern.js",
 base+"/wpm@"+hv+"/web-pixel-"+px+"@"+sv+"/sandbox/index.m.js",
];
(async()=>{
 for(const u of urls){
  for(const mode of ["worker","script"]){
   try{
    const r=await fetch(u,{headers:{"User-Agent":UA,"Referer":base+"/","Accept":"*/*","Sec-Fetch-Dest":mode,"Sec-Fetch-Mode":"same-origin","Sec-Fetch-Site":"same-origin"}});
    const t=await r.text();
    console.log(r.status+" len="+t.length+" dest="+mode+" "+u);
    if(r.status===200 && t.length>100){
      fs.writeFileSync("stores/wardrobeclear/data/投放/_live-probe/pixel-worker-2918809833.js", t);
      for(const kw of ["analytics.tiktok","ttq","tiktok","pixelCode"]){
        const n=(t.match(new RegExp(kw,"gi"))||[]).length;
        console.log("   "+kw+"="+n);
        if(n){const i=t.indexOf(kw);console.log("     ctx: "+t.slice(Math.max(0,i-250),i+350).replace(/\s+/g," "));}
      }
      return;
    }
   }catch(e){console.log("ERR "+e.message);}
  }
 }
})();
