const fs=require('fs');
const B='stores/wardrobeclear/data/fix/v3/live-faq.before.html';
const A='stores/wardrobeclear/data/fix/v3/faq-d27.html';
const before=fs.readFileSync(B,'utf8'), after=fs.readFileSync(A,'utf8');
const banned=['Standard','$4.99','$25.00','SGD','Singapore','over $30','10–17','12–20','8–12','9–13','9–15','9–17','free on orders over'];
const required=['Express shipping only','$9.99','$6.99','$30.00 or more','8–20 business days','30 destinations','United States, Canada, the United Kingdom','27 EU member states','USD','support@wardrobeclear.com'];
function count(hay,needle){let n=0,i=0;while((i=hay.indexOf(needle,i))!==-1){n++;i+=needle.length;}return n;}
const bannedHits={};for(const s of banned){const n=count(after,s);if(n)bannedHits[s]=n;}
const requiredMiss=required.filter(s=>count(after,s)===0);
// section split
function sections(html){const parts=html.split(/<h2>/).filter(Boolean);const out={};for(const p of parts){const title=p.split('</h2>')[0];out[title]=p;}return out;}
const sb=sections(before), sa=sections(after);
const common=Object.keys(sb).filter(k=>k in sa);
const changedSections=common.filter(k=>sb[k]!==sa[k]);
const missingSections=Object.keys(sb).filter(k=>!(k in sa));
const addedSections=Object.keys(sa).filter(k=>!(k in sb));
const res={ftp:{bannedHits,requiredMiss,changedSections,missingSections,addedSections,beforeLen:before.length,afterLen:after.length}};
fs.writeFileSync('stores/wardrobeclear/data/fix/v3/verify-result.json',JSON.stringify(res,null,2));
console.log(JSON.stringify(res,null,2));
