const BASE = 'https://glomyx.com';
async function j(u, o = {}) { const r = await fetch(u, o); return { s: r.status, t: await r.text(), h: r.headers }; }
(async () => {
  const prods = JSON.parse((await j(BASE + '/products.json?limit=5')).t).products;
  const v = prods[0].variants[0];
  console.log('variant', v.id, 'price', v.price);
  const add = await j(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [{ id: v.id, quantity: 1 }] }) });
  const cookie = (add.h.getSetCookie ? add.h.getSetCookie() : []).map(c => c.split(';')[0]).join('; ');
  const cart = JSON.parse((await j(BASE + '/cart.js', { headers: { Cookie: cookie } })).t);
  console.log('cart total', cart.total_price, cart.currency);
  for (const [c, p] of [['Germany','BE'],['France','IDF'],['United Kingdom','ENG'],['Switzerland','ZH'],['Norway','03'],['United States','CA']]) {
    const url = BASE + '/cart/shipping_rates.json?shipping_address[country]=' + encodeURIComponent(c) + '&shipping_address[province]=' + p + '&shipping_address[zip]=10115';
    const r = await j(url, { headers: { Cookie: cookie } });
    let out = r.t.slice(0, 120);
    try { const pj = JSON.parse(r.t); out = (pj.shipping_rates || []).map(x => x.name + '=' + x.price + ' ' + x.currency).join(' | ') || 'EMPTY'; } catch {}
    console.log(c.padEnd(16), r.s, out);
  }
})().catch(e => console.log('ERR', e.message));
