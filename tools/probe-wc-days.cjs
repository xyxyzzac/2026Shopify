const BASE = 'https://wardrobeclear.com';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function j(u, o = {}) { const r = await fetch(u, o); return { s: r.status, t: await r.text(), h: r.headers }; }
(async () => {
  const prods = JSON.parse((await j(BASE + '/products.json?limit=5')).t).products;
  const v = prods[0].variants[0];
  const add = await j(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [{ id: v.id, quantity: 1 }] }) });
  const cookie = (add.h.getSetCookie ? add.h.getSetCookie() : []).map(c => c.split(';')[0]).join('; ');
  const cases = [
    ['US', 'United States', 'CA', '90210'],
    ['DE', 'Germany', '', '10115'],
    ['CA', 'Canada', 'ON', 'M5V'],
  ];
  for (const [code, country, province, zip] of cases) {
    let url = BASE + '/cart/shipping_rates.json?shipping_address[country]=' + encodeURIComponent(country) + '&shipping_address[zip]=' + zip;
    if (province) url += '&shipping_address[province]=' + encodeURIComponent(province);
    const r = await j(url, { headers: { Cookie: cookie } });
    let out = r.t.slice(0, 80);
    try { const pj = JSON.parse(r.t); out = (pj.shipping_rates || []).map(x => x.name + '=' + x.price + ' ' + x.currency + ' days=' + JSON.stringify(x.delivery_days || null)).join(' | ') || 'EMPTY'; } catch {}
    console.log(code, r.s, out);
    await sleep(6000);
  }
})().catch(e => console.log('ERR', e.message));
