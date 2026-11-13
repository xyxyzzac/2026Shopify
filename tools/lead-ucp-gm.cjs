
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
(async()=>{
  const r = await fetch('https://glomyx.com/.well-known/ucp', {headers:{'User-Agent':UA}});
  const t = await r.text();
  console.log('STATUS', r.status, 'len', t.length);
  try { const j=JSON.parse(t); console.log('payment_handlers:', JSON.stringify(j.ucp?.payment_handlers ?? j.payment_handlers ?? 'none').slice(0,200)); } catch(e){ console.log('non-json', t.slice(0,200)); }
})();
