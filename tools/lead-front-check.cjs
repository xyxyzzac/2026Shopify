
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
async function get(url, opts={}) {
  const r = await fetch(url, { ...opts, headers: { 'User-Agent': UA, ...(opts.headers||{}) } });
  const t = await r.text();
  return { status: r.status, len: t.length, text: t };
}
(async()=>{
  const base='https://wardrobeclear.com';
  const home = await get(base+'/');
  console.log('HOME', home.status, home.len, 'password_page=', /password|Opening soon|store-password/i.test(home.text), 'title=', (home.text.match(/<title>([^<]*)<\/title>/i)||[])[1]);
  const pj = await get(base+'/products.json?limit=3');
  let pjOk = false, variants=[];
  try { const j = JSON.parse(pj.text); pjOk = true; variants = j.products.flatMap(p=>p.variants.map(v=>({id:v.id, title:p.title, price:v.price, available:v.available}))); } catch(e) {}
  console.log('PRODUCTS', pj.status, 'jsonOk=', pjOk, JSON.stringify(variants.slice(0,3)));
  if (pjOk && variants.length) {
    const v = variants.find(x=>x.available) || variants[0];
    const body = JSON.stringify({ items: [{ id: v.id, quantity: 1 }] });
    const add = await get(base+'/cart/add.js', { method:'POST', headers:{'Content-Type':'application/json'}, body });
    console.log('ADD', add.status, add.text.slice(0,200));
    const cart = await get(base+'/cart.js');
    console.log('CART', cart.status, cart.text.slice(0,300));
    if (cart.status===200) { try { const c=JSON.parse(cart.text); console.log('CHECKOUT_URL', c.checkout_url || ('https://checkout.shopify.com/... token='+c.token), 'currency=', c.currency, 'items=', c.item_count, 'total=', c.total_price); } catch(e){} }
  }
  const sp = await get(base+'/policies/shipping-policy');
  const pick = (re) => (sp.text.match(re)||[])[0];
  console.log('SHIPPING_POLICY', sp.status, 'has10-17=', /10\s*[–-]\s*17/.test(sp.text), 'free30=', /\$30/.test(sp.text), 'countries237=', /237/.test(sp.text));
})();
