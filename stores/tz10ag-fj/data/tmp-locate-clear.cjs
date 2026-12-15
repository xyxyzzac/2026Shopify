const fs=require('fs');
const t=fs.readFileSync('stores/tz10ag-fj/data/desc-1to1/brightmas-desc-after-bleed.html','utf8');
const i=t.indexOf('<section class="fb-clear');
console.log('section start at',i,'of',t.length);
console.log('BEFORE:', t.slice(Math.max(0,i-160),i).replace(/\s+/g,' '));
const end=t.indexOf('</section>',i)+10;
console.log('SECTION len:', end-i);
console.log('SECTION head:', t.slice(i,i+220).replace(/\s+/g,' '));
console.log('AFTER:', t.slice(end,end+160).replace(/\s+/g,' '));
