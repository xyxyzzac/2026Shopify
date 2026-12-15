(async()=>{
 const u="https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?preview_theme_id=189067198552&cb="+Date.now();
 const r=await fetch("https://r.jina.ai/"+u,{headers:{"X-No-Cache":"true"}});
 const t=await r.text();
 require("fs").writeFileSync("stores/tz10ag-fj/data/cam-1to1/preview-render-v3.txt",t);
 const c=s=>t.split(s).length-1;
 console.log(JSON.stringify({tenTo17:c("10\u201317"),within2:c("2 business days"),upTo7:c("up to 7"),within3:c("3 business days after payment is confirmed"),nine13:c("9\u201313 business days"),refund10:c("10 business days"),five7:c("5\u20137 business days"),spots:c("16"),shipAcc:c("Shipping & Returns"),secure:c("Secure payment"),buvoraq:c("buvoraq"),myshopline:c("myshopline"),eur3690:c("\u20ac36,90"),eur13990:c("\u20ac139,90")},null,1));
})();
