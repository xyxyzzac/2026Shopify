const fs=require("fs");
(async()=>{
 const u="https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?preview_theme_id=189067198552&cb="+Date.now();
 const r=await fetch("https://r.jina.ai/"+u,{headers:{"X-No-Cache":"true"}});
 const t=await r.text();
 fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/preview-render-v2.txt",t);
 const idx=(s)=>{const i=t.indexOf(s);return i<0?"MISSING":i;};
 const keys=["\u20ac36,90","Free shipping on orders over \u20ac29","Worldwide shipping","30-day returns","Secure payments","Color","Add to cart","Availability Status","16 spots","Shipping & Returns","Secure payment","Key features"];
 const map={}; keys.forEach(k=>map[k]=idx(k));
 console.log(JSON.stringify(map,null,1));
 const before=(a,b)=>{const i=idx(a),j=idx(b);return (typeof i==="number"&&typeof j==="number")?i<j:"?";};
 console.log("price<freeShip",before("\u20ac36,90","Free shipping on orders over \u20ac29"));
 console.log("freeShip<trust3",before("Free shipping on orders over \u20ac29","Worldwide shipping"));
 console.log("trust3<Color",before("Worldwide shipping","Color"));
 console.log("Color<ATC",before("Color","Add to cart"));
 console.log("ATC<Availability",before("Add to cart","Availability Status"));
 console.log("availability<fold",before("16 spots","Shipping & Returns"));
})();
