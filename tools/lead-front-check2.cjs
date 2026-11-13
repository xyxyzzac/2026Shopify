
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const jar = new Map();
function setCookies(res){ const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : []; for (const c of raw){ const [kv]=c.split(';'); const i=kv.indexOf('='); jar.set(kv.slice(0,i), kv.slice(i+1)); } }
function cookieHeader(){ return [...jar.entries()].map(([k,v])=>k+'='+v).join('; '); }
async function req(url, opts={}) {
  const headers = { 'User-Agent': UA, ...(opts.headers||{}) };
  if (jar.size) headers['Cookie'] = cookieHeader();
  const r = await fetch(url, { ...opts, headers, redirect: 'manual' });
  setCookies(r);
  const t = await r.text();
  return { status: r.status, loc: r.headers.get('location'), text: t };
}
(async()=>{
  const base='https://wardrobeclear.com';
  const home = await req(base+'/');
  const idx = home.text.toLowerCase().indexOf('password');
  console.log('HOME', home.status, 'loc=', home.loc, 'len', home.text.length);
  console.log('PWD_CTX:', JSON.stringify(home.text.slice(Math.max(0,idx-160), idx+160)));
  console.log('HAS_password_section=', /shopify-section-password|<meta[^>]*password/i.test(home.text), 'HAS_OPENING_SOON=', /opening soon/i.test(home.text));
  const add = await req(base+'/cart/add.js', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({items:[{id:67879905067241,quantity:1}]})});
  console.log('ADD', add.status, add.text.slice(0,120));
  const cart = await req(base+'/cart.js');
  let token=null; try { token = JSON.parse(cart.text).token; } catch(e){}
  console.log('CART items=', (()=>{try{return JSON.parse(cart.text).item_count}catch(e){return 'ERR'}})(), 'token=', token);
  if (token) {
    const co = await req('https://checkout.shopify.com/'+token.split('').map(()=>'').join('') , {}).catch(()=>null);
  }
  // checkout: use cart permalink to get checkout URL
  const perm = await req(base+'/cart', {});
  const m = perm.text.match(/https:\/\/checkout\.shopify\.com\/[^"']+/);
  console.log('CHECKOUT_FROM_CART_PAGE', m ? m[0].slice(0,120) : 'none');
  if (token) {
    const co = await req('https://checkout.shopify.com/'+token);
    console.log('CHECKOUT', co.status, 'loc=', co.loc, 'len=', co.text.length, 'hasPay=', /Oceanpayment|oceanpayment|credit card|Shop Pay/i.test(co.text), 'title=', (co.text.match(/<title>([^<]*)<\/title>/i)||[])[1]);
  }
})();
