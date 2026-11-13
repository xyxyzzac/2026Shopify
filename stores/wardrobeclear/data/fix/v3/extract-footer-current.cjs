
const fs=require('fs'),path=require('path');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/footer-current.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);
if(j.errors){console.log('GRAPHQL ERRORS',JSON.stringify(j.errors));process.exit(0)}
const t=j.data.theme;console.log('theme',t.name,t.role,t.updatedAt,'userErrors',JSON.stringify(t.files.userErrors));
const dir='stores/wardrobeclear/data/fix/v3/footer-current-before';fs.mkdirSync(dir,{recursive:true});
for(const n of t.files.nodes){const c=n.body&&n.body.content||'';fs.writeFileSync(path.join(dir,n.filename.replace(/\//g,'__')),c,'utf8');console.log(n.filename,'chars',c.length);}
