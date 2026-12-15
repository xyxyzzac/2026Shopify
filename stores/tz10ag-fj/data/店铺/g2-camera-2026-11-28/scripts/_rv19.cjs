const fs=require("fs");const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const BASE="https://buvoraq.com/api/gsv-comment-plugin";
const H={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36","Content-Type":"application/json","Accept":"application/json","Origin":"https://buvoraq.com","Referer":"https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries","Accept-Language":"en-US,en;q=0.9"};
const spu="16077861115186228814652665";
const bodies=[
 {name:"list-a",path:"/comment/query/list",b:{productId:spu,page:1,pageSize:12}},
 {name:"summary",path:"/comment/query/summary",b:{productId:spu}},
 {name:"setting",path:"/comment/query/setting",b:{productId:spu}}
];
(async()=>{
 for(const x of bodies){
  try{
   const r=await fetch(BASE+x.path,{method:"POST",headers:H,body:JSON.stringify(x.b)});
   const t=await r.text();
   console.log("==",x.name,r.status,r.headers.get("content-type"),"len",t.length);
   console.log(t.slice(0,600).replace(/\s+/g," "));
   fs.writeFileSync(dir+"api-"+x.name+".txt",t);
  }catch(e){console.log("ERR",x.name,e.message);}
 }
})();
