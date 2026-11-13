const fs=require('fs'), path=require('path');
const j=JSON.parse(fs.readFileSync('stores/tz10ag-fj/data/queries/q-brand-products-full.json','utf8').replace(/^\uFEFF/,''));
const nodes=j.data.products.nodes;
const index=[];
for (const p of nodes) {
  p.images.nodes.forEach((img, i) => {
    const ext = (img.url.match(/\.(png|jpg|jpeg|webp|gif)(\?|$)/i)||[])[1] || 'jpg';
    const key = (p.handle + '__' + (i+1) + '__' + (img.id||'').split('/').pop().replace(/\D/g,'')).replace(/[^a-zA-Z0-9_.-]/g,'_');
    index.push({ handle:p.handle, productTitle:p.title, position:i+1, imageId:img.id, url:img.url, ext, file:key + '.' + ext });
  });
}
fs.mkdirSync('stores/tz10ag-fj/data/img',{recursive:true});
fs.writeFileSync('stores/tz10ag-fj/data/img-index.json', JSON.stringify(index,null,1));
console.log('TOTAL', index.length);
(async()=>{
  let done=0, fail=0;
  const CONC=8;
  async function worker(list) {
    for (const it of list) {
      const target='stores/tz10ag-fj/data/img/'+it.file;
      if (fs.existsSync(target) && fs.statSync(target).size>1000) { done++; continue; }
      try {
        const r = await fetch(it.url + '&width=1000');
        if (!r.ok) throw new Error('HTTP '+r.status);
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length < 500) throw new Error('tiny');
        fs.writeFileSync(target, buf);
        done++;
      } catch(e) { fail++; fs.writeFileSync(target+'.err',''); }
      if (done % 100 === 0) console.log('progress', done, 'fail', fail, new Date().toISOString());
    }
  }
  const chunks = Array.from({length:CONC},(_,i)=>index.filter((_,idx)=>idx%CONC===i));
  await Promise.all(chunks.map(c=>worker(c)));
  console.log('DOWNLOAD_DONE done='+done+' fail='+fail);
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
