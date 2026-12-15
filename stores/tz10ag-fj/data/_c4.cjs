const fs=require("fs");
for(const f of ["stores/tz10ag-fj/data/policy-shipping.txt","stores/tz10ag-fj/data/policy-refund.txt"]){
 const t=fs.readFileSync(f,"utf8");
 console.log("=====",f,t.length,"chars");
 console.log(t.replace(/<[^>]+>/g," ").replace(/\s+/g," ").slice(0,2600));
 console.log();
}
