const fs=require('fs');
const files=fs.readdirSync('.tools/secrets');
for(const f of files){
  const p='.tools/secrets/'+f;const st=fs.statSync(p);
  let info='';
  try{const j=JSON.parse(fs.readFileSync(p,'utf8'));
    info=Object.keys(j).map(k=>{const v=j[k];return k+'='+(typeof v==='string'?('str(len '+v.length+')'):JSON.stringify(v));}).join(', ');
  }catch(e){info='parse err';}
  console.log(f,'| mtime',st.mtime.toISOString(),'|',info);
}
