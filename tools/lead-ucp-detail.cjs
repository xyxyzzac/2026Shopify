
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
(async()=>{
  const r = await fetch('https://wardrobeclear.com/.well-known/ucp', {headers:{'User-Agent':UA}});
  const t = await r.text();
  let j=null; try{ j=JSON.parse(t); }catch(e){ console.log('parse err', t.slice(0,200)); return; }
  const flat = JSON.stringify(j);
  console.log('STATUS', r.status, 'len', t.length);
  console.log('has_payment_handlers', flat.includes('payment_handlers'));
  const m = flat.match(/"payment_handlers":[^\]]*\]/);
  console.log('payment_handlers:', m ? m[0].slice(0,800) : 'NOT FOUND');
  // print top-level keys and any 'payment' related values
  const walk=(o,p='')=>{ if(o&&typeof o==='object'){ for(const k of Object.keys(o)){ if(/pay/i.test(k)) console.log('KEY', p+'.'+k, JSON.stringify(o[k]).slice(0,300)); walk(o[k], p+'.'+k); } } };
  walk(j);
})();
