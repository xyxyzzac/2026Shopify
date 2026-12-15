const fs=require("fs");
const a=fs.readFileSync("stores/tz10ag-fj/data/cam-1to1/live-camera-postpublish.txt","utf8");
const b=fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/live-brightmas-postpublish.txt","utf8");
for(const [n,t] of [["camera",a],["brightmas",b]]){
  console.log(n,"len",t.length,"| wishlist(lower)",(t.match(/wishlist/gi)||[]).length,"| compare(lower)",(t.match(/compare/gi)||[]).length,"| has footer",/Footer|footer/.test(t),"| has 'Return to shop'",/Return to shop/.test(t));
  console.log(n,"head:",JSON.stringify(t.slice(0,180)));
}
