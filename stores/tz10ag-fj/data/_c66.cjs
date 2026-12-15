const fs=require("fs");
const t=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/live-camera-postpublish.txt","utf8");
for(const w of ["Wishlist","Compare"]){
  let i=-1,n=0;
  while((i=t.indexOf(w,i+1))>=0 && n<4){ console.log("["+w+"]", JSON.stringify(t.slice(Math.max(0,i-120), i+90))); n++; }
}
const tpl=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/product.1to1cam.json","utf8"));
const g=tpl.sections["main-product"].blocks["group_product_rjwCiM"];
const b=g.blocks["product_buy_button_9gRLMx"].settings;
console.log("buy settings:", JSON.stringify({show_wishlist:b.show_wishlist,show_compare:b.show_compare,show_dynamic_checkout:b.show_dynamic_checkout,show_gift_card_recipient:b.show_gift_card_recipient,show_price_variant:b.show_price_variant}));
