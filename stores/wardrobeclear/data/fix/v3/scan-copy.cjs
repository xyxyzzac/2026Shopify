const fs=require('fs');const path=require('path');
const dir='stores/wardrobeclear/data/fix/v3/theme-copy-scan';
const localFiles=fs.readdirSync(dir);
function origName(s){const i=s.indexOf('__');return i===-1?s:s.slice(0,i)+'/'+s.slice(i+2);}
const patterns=[
  ['D26_Standard',/\bStandard\b/g],
  ['D26_499',/\$4\.99|\b4\.99\b/g],
  ['D26_25',/\$25(?:\.00)?\b|\b25\.00\b/g],
  ['D26_70',/\$70(?:\.00)?\b|\b70\.00\b|满\s*70/g],
  ['D26_1226',/12[-–]26/g],
  ['D26_36days',/3[-–]6\s*days?/gi],
  ['D26_1017',/10[-–]17/g],
  ['D26_812',/\b8[-–]12\b/g],
  ['D26_913',/\b9[-–]13\b|\b9[-–]15\b|\b9[-–]17\b/g],
  ['D26_59',/\$59|\b5900\b|over\s*\$59/gi],
  ['D26_freestandard',/free\s+standard\s+shipping|free_standard|standard\s+shipping/gi],
  ['D26_threshold',/free_shipping_threshold/g],
  ['SGD',/\bSGD\b|S\$/g],
  ['OLD_days',/\b(7|18|21|25|30|35|40)[-–]\d{1,2}\s*(business\s*)?days?/gi],
  ['D20_return',/ship anything back|send anything back|return address|unused[, ]|unworn|non-?refundable|Hassle-free returns|return shipping/gi],
  ['D30_SG',/Singapore|新加坡|\bSG\b/g],
  ['D27_markers',/8[-–]20\s*business days|\$9\.99|\$6\.99|Express shipping only|free Express|Express only/gi],
  ['express',/\bExpress\b/g],
  ['paypal',/paypal/gi],
  ['worldwide',/worldwide/gi],
];
const results=[];
for(const lf of localFiles){
  const fn=origName(lf);
  const content=fs.readFileSync(path.join(dir,lf),'utf8');
  const lines=content.split('\n');
  for(let i=0;i<lines.length;i++){
    const line=lines[i];
    const hits=[];
    for(const [name,re] of patterns){re.lastIndex=0;if(re.test(line))hits.push(name);}
    if(hits.length)results.push({file:fn,line:i+1,hits,text:line.trim().slice(0,400)});
  }
}
fs.writeFileSync('stores/wardrobeclear/data/fix/v3/theme-copy-scan-results.json',JSON.stringify(results,null,1),'utf8');
console.log('total hit lines',results.length);
const byFile={};
for(const r of results){byFile[r.file]=byFile[r.file]||[];byFile[r.file].push(r);}
console.log('files with hits',Object.keys(byFile).length);
for(const [f,hits] of Object.entries(byFile)){
  console.log('\n### '+f+' ('+hits.length+' lines)');
  for(const h of hits.slice(0,6))console.log('  '+h.line+' ['+h.hits.join(',')+'] '+h.text.slice(0,220));
}
