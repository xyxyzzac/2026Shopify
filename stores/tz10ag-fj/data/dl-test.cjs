const fs=require('fs'), path=require('path');
(async()=>{
  const j=JSON.parse(fs.readFileSync('stores/tz10ag-fj/data/brand-image-samples.json','utf8'));
  const urls=j.all.slice(0,3).map(x=>x.url);
  urls.push('https://cdn.shopify.com/s/files/1/0866/4947/1064/files/bdzuml-console-hero.png?v=1794036873');
  fs.mkdirSync('stores/tz10ag-fj/data/img-test',{recursive:true});
  for (let i=0;i<urls.length;i++){
    const r=await fetch(urls[i]);
    const buf=Buffer.from(await r.arrayBuffer());
    const p='stores/tz10ag-fj/data/img-test/'+i+'.png';
    fs.writeFileSync(p,buf);
    console.log(i, r.status, buf.length, urls[i].split('/').pop());
  }
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});