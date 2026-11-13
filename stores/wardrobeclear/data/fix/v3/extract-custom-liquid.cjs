const fs=require('fs');
const base='stores/wardrobeclear/data/fix/v3/theme-copy-scan/';
for(const fn of ['templates__product.json','templates__index.json','templates__product.only_config.json']){
  const txt=fs.readFileSync(base+fn,'utf8');
  const lines=txt.split('\n');
  console.log('=== '+fn+' custom_liquid / liquid strings with claims ===');
  const re=/"liquid":\s*"((?:[^"\\]|\\.)*)"/g;let m;
  while((m=re.exec(txt))!==null){
    const raw=m[1];let s;try{s=JSON.parse('"'+raw+'"')}catch(e){s=raw}
    const plain=s.replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    if(/free|express|standard|shipping|delivery|\$\s?\d|\d+\s*(business\s*)?days|off|discount|gift/i.test(plain)){
      const lineNo=txt.slice(0,m.index).split('\n').length;
      console.log(' line~'+lineNo+': '+plain.slice(0,500));
    }
  }
  console.log();
}
