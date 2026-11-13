const fs=require('fs');const path=require('path');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/theme-files-content.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);
if(j.errors){console.log('GRAPHQL ERRORS',JSON.stringify(j.errors));process.exit(0)}
const t=j.data.theme;
console.log('theme',t.id,t.name,t.role);
const conn=t.files;
console.log('userErrors:',JSON.stringify(conn.userErrors));
const dir='stores/wardrobeclear/data/fix/v3/theme-before';
fs.mkdirSync(dir,{recursive:true});
for(const n of conn.nodes){
  const safe=n.filename.replace(/\//g,'__');
  const content=n.body&&n.body.content!=null?n.body.content:'';
  fs.writeFileSync(path.join(dir,safe),content,'utf8');
  const hits=[];
  for(const kw of ['currency','language','localization','show_currency','show_language','content_for','country_selector','country','locale']){
    const c=(content.toLowerCase().match(new RegExp(kw.toLowerCase(),'g'))||[]).length;
    if(c)hits.push(kw+'='+c);
  }
  console.log(n.filename,'| size',n.size,'| chars',content.length,'|',hits.join(', '));
}
