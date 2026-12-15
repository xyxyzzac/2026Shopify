const fs=require("fs");const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const API="https://buvoraq.com/api/gsv-comment-plugin/comment/query/list";
const spu="16077861115186228814652665";
const body=JSON.stringify({productId:spu,page:1,pageSize:12});
const H={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36","Content-Type":"application/json","Accept":"*/*"};
const proxies=[
 "https://corsproxy.io/?url="+encodeURIComponent(API),
 "https://api.codetabs.com/v1/proxy/?quest="+encodeURIComponent(API),
 "https://api.allorigins.win/raw?url="+encodeURIComponent(API)
];
(async()=>{
 for(const p of proxies){
  for(const m of ["POST","GET"]){
   try{
    const r=await fetch(p,{method:m,headers:H,body:m==="POST"?body:undefined});
    const t=await r.text();
    console.log("==",m,p.slice(0,60),r.status,"len",t.length);
    console.log(t.slice(0,220).replace(/\s+/g," "));
    if(t.length>200) fs.writeFileSync(dir+"proxy-"+m+"-"+p.slice(8,20).replace(/\W/g,"")+".txt",t);
   }catch(e){console.log("ERR",m,p.slice(0,50),e.message);}
  }
 }
})();
