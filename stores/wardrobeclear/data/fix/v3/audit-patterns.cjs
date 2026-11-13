const fs=require('fs');const path=require('path');
const dir='stores/wardrobeclear/data/fix/v3/theme-copy-scan';
const files=fs.readdirSync(dir);
function origName(s){const i=s.indexOf('__');return i===-1?s:s.slice(0,i)+'/'+s.slice(i+2);}
const checks={
 '4.99':/\$?4\.99/,
 '25.00':/\$?25\.00/,
 '\$25':/\$25\b/,
 '\$70':/\$70|70\.00/,
 'Singapore':/Singapore/,
 '12-26':/12[-–]26/,
 '3-6 days':/3[-–]6\s*days/i,
 '10-17':/10[-–]17/,
 'free standard':/free\s+standard/i,
 'Free standard':/Free\s+standard/,
 '\$30':/\$30(?![\.0-9])/,
};
const out={};
for(const [label,re] of Object.entries(checks)){
  out[label]=[];
  for(const lf of files){
    const fn=origName(lf);
    const lines=fs.readFileSync(path.join(dir,lf),'utf8').split('\n');
    lines.forEach((l,i)=>{if(re.test(l))out[label].push({file:fn,line:i+1,text:l.trim().slice(0,220)});});
  }
}
fs.writeFileSync('stores/wardrobeclear/data/fix/v3/audit-pattern-hits.json',JSON.stringify(out,null,1),'utf8');
for(const [label,hits] of Object.entries(out)){
  console.log('\n## '+label+' ('+hits.length+')');
  for(const h of hits.slice(0,12))console.log('  '+h.file+':'+h.line+' | '+h.text.slice(0,180));
}
