const SRC="https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries";
(async()=>{
 const tries=[
  {name:"wait-plugin",h:{"X-Wait-For-Selector":".plugin-product-comment","X-Timeout":"30"}},
  {name:"wait-commentinfo",h:{"X-Wait-For-Selector":".plugin-product-comment-commentInfo","X-Timeout":"30"}},
  {name:"sel-comment",h:{"X-Target-Selector":".plugin-product-comment","X-Timeout":"30"}}
 ];
 for(const t of tries){
  try{
   const r=await fetch("https://r.jina.ai/"+SRC,{headers:{"X-No-Cache":"true",...(t.h)}});
   const txt=await r.text();
   const has=/review|comment/i.test(txt);
   console.log("==",t.name,r.status,"chars",txt.length,"reviewWord",has,"avgStar",/4\.\d/.test(txt));
   console.log(txt.slice(0,300).replace(/\s+/g," "));
   require("fs").writeFileSync("stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/jina-"+t.name+".txt",txt);
  }catch(e){console.log("ERR",t.name,e.message);}
 }
})();
