const fs=require("fs");
const SRC="stores/tz10ag-fj/data/desc-1to1/brightmas-description-final.html";
const OUT="stores/tz10ag-fj/data/desc-1to1/brightmas-description-support.html";
const map=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/assets/files-upload-map.json","utf8"));
const sup=JSON.parse(fs.readFileSync("stores/tz10ag-fj/data/desc-1to1/assets/support-upload.json","utf8"));
let t=fs.readFileSync(SRC,"utf8");
const assert=(c,m)=>{ if(!c) throw new Error("ASSERT FAIL: "+m); };

// 1) support block replace
const s0=t.indexOf('<div class="fb-support">');
const s1=t.indexOf('</div>', t.indexOf('support@glomyx.com</a></p>'));
assert(s0>0 && s1>s0, "support block bounds");
const oldBlock=t.slice(s0, s1+6);
const emma=sup["emma-720.jpg"], lucas=sup["lucas-720.jpg"];
const newBlock=`<div class="fb-support">
<div class="fb-support-team">
<div class="fb-support-member"><img src="${emma.cdn}" alt="Emma, Glomyx customer support" width="720" height="720" loading="lazy"><span>Emma</span></div>
<div class="fb-support-member"><img src="${lucas.cdn}" alt="Lucas, Glomyx customer support" width="720" height="720" loading="lazy"><span>Lucas</span></div>
</div>
<p>Mon – Fri : 09:00 AM – 18:00 PM</p>
<p>Weekend : 09:00 AM – 17:00 PM</p>
<p>Average response time: 2 hours</p>
<p>Please email us at <a href="mailto:support@glomyx.com">support@glomyx.com</a></p>
</div>`;
t=t.slice(0,s0)+newBlock+t.slice(s1+6);

// 2) support CSS replace
const oldCss=`#festive-balcony .fb-support{margin-top:48px;text-align:center;padding:32px 20px;border:1px solid #e8d8bc;border-radius:24px;background:#fbf4e6}
#festive-balcony .fb-support img{width:min(320px,70%);border-radius:18px;margin-bottom:18px}
#festive-balcony .fb-support p{font-size:14px;color:#5f5b54;margin-top:8px}`;
assert(t.includes(oldCss),"support css present");
const newCss=`#festive-balcony .fb-support{margin-top:48px;text-align:center;padding:32px 20px;border:1px solid #e8d8bc;border-radius:24px;background:#fbf4e6}
#festive-balcony .fb-support-team{display:flex;justify-content:center;align-items:flex-start;gap:32px;flex-wrap:wrap;margin-bottom:22px}
#festive-balcony .fb-support-member{display:flex;flex-direction:column;align-items:center}
#festive-balcony .fb-support-member img{display:block;width:min(180px,40vw);aspect-ratio:1/1;object-fit:cover;border-radius:18px}
#festive-balcony .fb-support-member span{margin-top:10px;font-size:13px;font-weight:600;color:#5f5b54;letter-spacing:.2px}
#festive-balcony .fb-support p{font-size:14px;color:#5f5b54;margin-top:8px}`;
t=t.replace(oldCss,newCss);

// 3) body image hotlinks -> cdn
const order=["desc-img-1.webp","desc-img-2.webp","desc-img-3.webp","desc-img-4.webp","desc-img-5.webp","desc-img-6.png"];
const hot=[...t.matchAll(/<img[^>]*src="([^"]*myshopline[^"]*)"/g)].map(m=>m[1]);
console.log("remaining hotlinks", hot.length);
assert(hot.length===6, "expected 6 remaining hotlinks, got "+hot.length);
let i=0;
t=t.replace(/<img([^>]*?)src="([^"]*myshopline[^"]*)"/g,(mm,pre,src)=>{ const m=map[order[i++]]; return `<img${pre}src="${m.cdn}"`; });

// 4) assertions
const checks={
  myshopline:(t.match(/myshopline/g)||[]).length,
  cdn:(t.match(/cdn\.shopify\.com/g)||[]).length,
  hoursFri:(t.match(/Mon – Fri : 09:00 AM – 18:00 PM/g)||[]).length,
  hoursWeekend:(t.match(/Weekend : 09:00 AM – 17:00 PM/g)||[]).length,
  emma:(t.match(/>Emma</g)||[]).length,
  lucas:(t.match(/>Lucas</g)||[]).length,
  oldHours:(t.match(/8:00 AM to 8:30 PM/g)||[]).length,
  chars:t.length,
  lines:t.split(/\r?\n/).length,
};
console.log(JSON.stringify(checks,null,1));
assert(checks.myshopline===0,"no myshopline");
assert(checks.cdn===8,"8 cdn imgs");
assert(checks.hoursFri===1&&checks.hoursWeekend===1,"hours once");
assert(checks.oldHours===0,"old hours gone");
fs.writeFileSync(OUT,t);
console.log("written",OUT,fs.statSync(OUT).size,"B");
