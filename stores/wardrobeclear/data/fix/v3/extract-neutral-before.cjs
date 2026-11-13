const fs=require('fs'),path=require('path');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/neutral-before.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);
if(j.errors){console.log('GRAPHQL ERRORS',JSON.stringify(j.errors));process.exit(0)}
const t=j.data.theme;
console.log('theme',t.name,t.role,'updatedAt',t.updatedAt,'userErrors',JSON.stringify(t.files.userErrors));
const dir='stores/wardrobeclear/data/fix/v3/theme-neutral-before';fs.mkdirSync(dir,{recursive:true});
for(const n of t.files.nodes){
  const safe=n.filename.replace(/\//g,'__');
  const c=n.body&&n.body.content!=null?n.body.content:'';
  fs.writeFileSync(path.join(dir,safe),c,'utf8');
  console.log(n.filename,'chars',c.length,'| selector?',/top_bar_localization/.test(c),'| showcase flags:',/show_currency/.test(c)?('show_currency='+(c.match(/"show_currency": (true|false)/)||[])[1]):'-');
}
