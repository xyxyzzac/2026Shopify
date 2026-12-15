const fs=require("fs");const dir="stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/";
const s=fs.readFileSync(dir+"source.html","utf8");
["aggregateRating","ratingValue","reviewCount","starRating","comment_count","commentCount","commentList","userName","avatar"].forEach(k=>{
 const n=(s.match(new RegExp(k,"gi"))||[]).length;console.log(k,"=>",n);
 if(n){const i=s.search(new RegExp(k,"i"));console.log("   ",s.slice(Math.max(0,i-160),i+220).replace(/\s+/g," "));}
});
