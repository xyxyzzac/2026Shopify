const fs=require("fs");
const url="https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera?preview_theme_id=189067198552&cb="+Date.now();
(async()=>{
 const r=await fetch("https://r.jina.ai/"+url,{headers:{"X-No-Cache":"true","Accept":"text/plain"}});
 const t=await r.text();
 fs.writeFileSync("stores/tz10ag-fj/data/cam-1to1/preview-render.txt",t);
 console.log("HTTP",r.status,"chars",t.length);
 const c=re=>((t.match(re)||[]).length);
 const rows={
  "€36,90":c(/36,90/g),"€139,90":c(/139,90/g),"Availability Status":c(/Availability Status/gi),"16 spots":c(/16 spots/g),
  "free ship €29 line":c(/Free shipping on orders over .29/g),
  "Worldwide shipping":c(/Worldwide shipping/g),"30-day returns":c(/30-day returns/g),"Secure payments":c(/Secure payments/g),
  "Key features":c(/Key features/gi),"In the box":c(/In the box/gi),"Accessory Guide":c(/Accessory Guide/g),
  "Need help with an order":c(/Need help with an order/g),"support@glomyx.com":c(/support@glomyx.com/g),
  "Color":c(/Color/g),
  "BAD Regular price":c(/Regular price/g),"BAD Sale price":c(/Sale price/g),"BAD Unit price":c(/Unit price/g),
  "BAD % OFF":c(/% OFF/g),"BAD Additional Information":c(/Additional Information/g),"BAD People Also Bought":c(/People Also Bought/g),
  "BAD Recently Viewed":c(/Recently Viewed/g),"BAD Add to Wishlist":c(/Add to Wishlist/g),"BAD I18n Error":c(/I18n Error/g),
  "BAD returned":c(/buvoraq/gi),"Add to cart":c(/Add to cart/g),"Buy it now":c(/Buy it now/gi)
 };
 console.log(JSON.stringify(rows,null,1));
})();
