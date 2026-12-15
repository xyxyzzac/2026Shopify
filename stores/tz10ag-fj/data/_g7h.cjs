const fs=require("fs");
const dir="stores/tz10ag-fj/data/refund-30d/";
(async()=>{
 const get=u=>fetch("https://r.jina.ai/"+u,{headers:{"X-No-Cache":"true"}}).then(r=>r.text());
 const a=await get("https://glomyx.com/policies/refund-policy?cb="+Date.now());
 await new Promise(r=>setTimeout(r,1500));
 const b=await get("https://glomyx.com/pages/return-policy?cb="+Date.now());
 fs.writeFileSync(dir+"live-policy.txt",a); fs.writeFileSync(dir+"live-page.txt",b);
 const c=(s,n)=>s.split(n).length-1;
 const norm=s=>s.replace(/^Warning:.*$/gm,"").replace(/\s+/g," ").trim();
 const f=t=>({chars:t.length,thirty:c(t,"30 calendar days"),fourteen:c(t,"14 calendar days"),voluntary:c(t,"voluntary"),ten:c(t,"10 business days"),fs:c(t,"5\u20137 business days"),tf:c(t,"3\u20135 business days"),has14sec:t.includes("Your 14-day right of withdrawal"),notLimit:t.includes("does not replace, extend or limit")});
 console.log("POLICY",JSON.stringify(f(a)));
 console.log("PAGE  ",JSON.stringify(f(b)));
 console.log("sameNormalized:",norm(a)===norm(b));
 const i=a.indexOf("Return"), j=b.indexOf("Return");
 console.log("--- page text head ---\n"+b.slice(j,j+300));
})().catch(e=>{console.error("FAIL",e.message);process.exit(1);});
