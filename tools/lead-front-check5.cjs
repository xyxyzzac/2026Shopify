
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const jar = new Map();
function setCookies(res){ const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : []; for (const c of raw){ const [kv]=c.split(';'); const i=kv.indexOf('='); if(i>0) jar.set(kv.slice(0,i), kv.slice(i+1)); } }
async function req(url, opts={}) {
  const headers = { 'User-Agent': UA, 'Accept-Language':'en-US,en;q=0.9', ...(opts.headers||{}) };
  if (jar.size) headers['Cookie'] = [...jar.entries()].map(([k,v])=>k+'='+v).join('; ');
  const r = await fetch(url, { ...opts, headers, redirect: 'manual' });
  setCookies(r);
  const t = await r.text();
  return { status: r.status, loc: r.headers.get('location'), ct: r.headers.get('content-type'), text: t };
}
(async()=>{
  const base='https://wardrobeclear.com';
  let h = await req(base+'/');
  console.log('HOME', h.status);
  let a = await req(base+'/cart/add.js', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({items:[{id:67879905067241,quantity:1}]})});
  console.log('ADD', a.status, a.ct, a.text.slice(0,100).replace(/\s+/g,' '));
  let c = await req(base+'/cart.js');
  console.log('CARTJS', c.status, c.ct, c.text.slice(0,120).replace(/\s+/g,' '));
  if (c.status===200 && c.text.trim().startsWith('{')) {
    const cj = JSON.parse(c.text); const tok = cj.token;
    console.log('TOK', tok);
    for (const u of [base+'/checkout', base+'/cart/c/'+tok]) {
      const r = await req(u);
      console.log('TRY', u.slice(0,70), r.status, 'ct=', r.ct, 'loc=', (r.loc||'').slice(0,80), 'len=', r.text.length, 'title=', (r.text.match(/<title>([^<]*)<\/title>/i)||[])[1]);
      if (r.status===200) console.log('   body snip:', r.text.slice(0,200).replace(/\s+/g,' '));
      if (r.loc) { const r2 = await req(r.loc.startsWith('http')?r.loc:'https://checkout.shopify.com'+r.loc); console.log('   follow', r2.status, 'title=', (r2.text.match(/<title>([^<]*)<\/title>/i)||[])[1], 'len=', r2.text.length); }
    }
  }
})();
