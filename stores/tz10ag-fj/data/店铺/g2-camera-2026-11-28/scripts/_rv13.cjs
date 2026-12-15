const H={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/128 Safari/537.36","Content-Type":"application/json","Accept":"application/json, text/plain, */*","Origin":"https://buvoraq.com","Referer":"https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries"};
const body={productId:"16077861115186228814652665",page:1,pageSize:12,sortType:1,touristId:"00000000-0000-4000-8000-000000000000",locale:"en"};
const urls=["https://buvoraq.com/comment/query/list","https://buvoraq.com/api/comment/query/list","https://front.myshopline.com/api/comment/query/list","https://buvoraq.com/api/comment/query/summary"];
(async()=>{
 for(const u of urls){
  try{
   const r=await fetch(u,{method:"POST",headers:H,body:JSON.stringify(body)});
   const t=await r.text();
   console.log("== POST",u,r.status,r.headers.get("content-type"));
   console.log(t.slice(0,400).replace(/\s+/g," "));
  }catch(e){console.log("== ERR",u,e.message);}
 }
})();
