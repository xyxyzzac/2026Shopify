const fs=require("fs");
const all=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/home-1to1/our-products.json","utf8"));
const map=[
 ["diy-led-pixel-curtain-lights","DIY LED Pixel Curtain Lights"],
 ["christmas","Custom LED Car Display"],
 ["glowlume-lights","Christmas Tree LED Lights"],
 ["merryglow-christmas-sky-projector-220307684601","Christmas Sky Projector"],
 ["brightmas-smart-balcony-lights","Smart Balcony Lights"],
 ["glomyx-e2-84-a2-smart-animated-christmas-balcony-lights","Smart Animated Christmas Balcony Lights"],
];
const out=[];
for(const [h,label] of map){
 const p=all.find(x=>x.handle===h);
 if(!p){console.log("MISS",h);continue;}
 out.push({n:out.length+1,label,handle:p.handle,title:p.title,status:p.status,inv:p.inv,img:p.img});
 console.log(out.length,label.padEnd(38),p.status,"|",p.handle,"| img",p.img?"y":"NO");
}
fs.writeFileSync("stores/tz10ag-fj/data/home-1to1/six-categories.json",JSON.stringify(out,null,1));
console.log("WROTE six-categories.json",out.length,"/ 6");
