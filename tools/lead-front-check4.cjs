
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const jar = new Map();
function setCookies(res){ const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : []; for (const c of raw){ const [kv]=c.split(';'); const i=kv.indexOf('='); if(i>0) jar.set(kv.slice(0,i), kv.slice(i+1)); } }
async function req(url, opts={}) {
  const headers = { 'User-Agent': UA, ...(opts.headers||{}) };
  if (jar.size) headers['Cookie'] = [...jar.entries()].map(([k,v])=>k+'='+v).join('; ');
  const r = await fetch(url, { ...opts, headers, redirect: 'manual' });
  setCookies(r);
  const t = await r.text();
  return { status: r.status, loc: r.headers.get('location'), text: t };
}
(async()=>{
  const base='https://wardrobeclear.com';
  await req(base+'/');
  await req(base+'/cart/add.js', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({items:[{id:67879905067241,quantity:1}]})});
  const cart = await req(base+'/cart.js');
  const cj = JSON.parse(cart.text);
  const tok = cj.token;
  console.log('TOKEN', tok);
  const cands = [
    base+'/checkout',
    base+'/cart/c/'+tok,
    'https://checkout.shopify.com/'+tok.split('?')[0],
    base+'/cart/'+tok,
  ];
  for (const u of cands) {
    try {
      const r = await req(u);
      console.log('TRY', u.slice(0,90), '=>', r.status, 'loc=', (r.loc||'').slice(0,90), 'len=', r.text.length, 'title=', (r.text.match(/<title>([^<]*)<\/title>/i)||[])[1]);
    } catch(e) { console.log('TRY', u.slice(0,90), 'ERR', String(e.message).slice(0,100)); }
  }
})();
