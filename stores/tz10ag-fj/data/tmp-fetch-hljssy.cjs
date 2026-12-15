(async()=>{
 const u='https://hljssy.com/products/hljssy%E2%84%A2humidifier?';
 try{
  const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'}});
  const t=await r.text();
  console.log('status='+r.status+' len='+t.length);
  const title=t.match(/<title>([^<]*)<\/title>/i); console.log('title='+(title?title[1].trim():'none'));
  const prices=[...t.matchAll(/(?:€|\$|£)\s?\d+[.,]\d{2}/g)].slice(0,12).map(m=>m[0]); console.log('prices='+JSON.stringify(prices));
  const og=t.match(/<meta property="og:title" content="([^"]*)"/i); console.log('og:title='+(og?og[1]:'none'));
  const h1=t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i); console.log('h1='+(h1?h1[1].replace(/<[^>]+>/g,'').trim().slice(0,80):'none'));
  console.log('hasHumidifier='+/humidifier/i.test(t)+' hasScent='+/scent/i.test(t));
 }catch(e){ console.log('ERR '+e.message); }
})();
