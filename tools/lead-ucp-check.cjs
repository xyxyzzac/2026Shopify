
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
(async()=>{
  const urls=[
    'https://wardrobeclear.com/.well-known/ucp',
    'https://wardrobeclear.com/apple-developer-merchantid-domain-association',
    'https://wardrobeclear.com/.well-known/shopify/apple-developer-merchantid-domain-association',
  ];
  for (const u of urls) {
    try {
      const r = await fetch(u, {headers:{'User-Agent':UA}});
      const t = await r.text();
      console.log(u, '=>', r.status, 'ct=', (r.headers.get('content-type')||'').slice(0,40), 'len=', t.length, t.slice(0,300).replace(/\s+/g,' '));
    } catch(e){ console.log(u,'ERR',String(e.message).slice(0,100)); }
    await new Promise(x=>setTimeout(x, 5000));
  }
})();
