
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
  console.log('CART items=', cj.item_count, 'token=', cj.token, 'checkout_url=', cj.checkout_url, 'currency=', cj.currency, 'total=', cj.total_price);
  const co = await req(cj.checkout_url);
  console.log('CHECKOUT', co.status, 'loc=', co.loc, 'len=', co.text.length, 'title=', (co.text.match(/<title>([^<]*)<\/title>/i)||[])[1]);
  console.log('SNIP:', (co.text.match(/<h1[^>]*>([^<]*)<\/h1>/i)||[])[1] || co.text.slice(0,300).replace(/\s+/g,' '));
  if (co.loc) {
    const co2 = await req(co.loc.startsWith('http') ? co.loc : 'https://wardrobeclear.com'+co.loc);
    console.log('CHECKOUT2', co2.status, 'len=', co2.text.length, 'title=', (co2.text.match(/<title>([^<]*)<\/title>/i)||[])[1]);
  }
})();
