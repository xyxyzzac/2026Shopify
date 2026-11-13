
const fs = require('fs'), path = require('path');
const BASE = 'https://wardrobeclear.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const OUT = 'stores/wardrobeclear/data/店铺/核验-2026-11-14';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ev = { fetchedAt: new Date().toISOString(), base: BASE, steps: {} };

async function req(url, opts = {}) {
  const t0 = Date.now();
  const r = await fetch(url, {
    redirect: 'manual',
    ...opts,
    headers: { 'User-Agent': UA, 'Accept': 'text/html,application/json,*/*', ...(opts.headers || {}) },
  });
  const text = await r.text();
  const h = {};
  r.headers.forEach((v, k) => { if (!['set-cookie'].includes(k)) h[k] = v; });
  const cookies = (r.headers.getSetCookie ? r.headers.getSetCookie() : []).map(c => c.split(';')[0]);
  return { url, status: r.status, location: r.headers.get('location'), headers: h, cookies, cookie: cookies.join('; '), text, ms: Date.now() - t0 };
}
const strip = (html) => {
  let s = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const main = (s.match(/<main[\s\S]*?<\/main>/i) || s.match(/<body[\s\S]*?<\/body>/i) || [s])[0];
  return main.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
};

(async () => {
  // 1) storefront public reachability
  const root = await req(BASE + '/?cb=' + Date.now());
  ev.steps.root = { status: root.status, location: root.location, finalHost: root.url, title: (root.text.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || null,
    isPasswordPage: /<form[^>]+action="\/password"|name="password"|Opening soon|Store password/i.test(root.text),
    hasAddToCart: /\/cart\/add/.test(root.text), server: root.headers['server'] || null, ms: root.ms };
  const pw = await req(BASE + '/password');
  ev.steps.passwordPage = { status: pw.status, title: (pw.text.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || null };

  // 2) products.json
  const pj = await req(BASE + '/products.json?limit=250');
  let products = [];
  try { products = JSON.parse(pj.text).products || []; } catch (e) {}
  ev.steps.productsJson = { status: pj.status, count: products.length,
    titles: products.map(p => p.title), variantsTotal: products.reduce((a, p) => a + (p.variants || []).length, 0) };
  let chosen = null;
  for (const p of products) for (const v of (p.variants || [])) if (v.available && !chosen) chosen = { product: p.title, handle: p.handle, id: v.id, title: v.title, price: v.price, sku: v.sku, inventory_quantity: v.inventory_quantity, available: v.available };
  if (!chosen && products[0]) { const v = products[0].variants[0]; chosen = { product: products[0].title, handle: products[0].handle, id: v.id, title: v.title, price: v.price, sku: v.sku, inventory_quantity: v.inventory_quantity, available: v.available }; }
  ev.steps.chosenVariant = chosen;

  if (!chosen) { console.log('NO PRODUCTS'); fs.writeFileSync(path.join(OUT, 'storefront-probe.json'), JSON.stringify(ev, null, 2)); return; }

  // 3) cart add
  const add = await req(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ items: [{ id: chosen.id, quantity: 1 }] }) });
  ev.steps.cartAdd = { status: add.status, cookie: add.cookie, body: add.text.slice(0, 1500) };
  const cookie = add.cookie;
  await sleep(1200);
  const cart = await req(BASE + '/cart.js', { headers: { 'Accept': 'application/json', Cookie: cookie } });
  let cartJson = null; try { cartJson = JSON.parse(cart.text); } catch (e) {}
  ev.steps.cartJs = { status: cart.status, json: cartJson };

  // 4) shipping rates, under threshold
  const rateUrls = {};
  const cases = [
    ['US-under30', 'United States', 'CA', '90210'],
    ['DE-under30', 'Germany', '', '10115'],
    ['GB-under30', 'United Kingdom', '', 'SW1A 1AA'],
    ['CA-under30', 'Canada', 'ON', 'M5V 2T6'],
  ];
  for (const [label, country, province, zip] of cases) {
    let u = BASE + '/cart/shipping_rates.json?shipping_address[country]=' + encodeURIComponent(country) + '&shipping_address[zip]=' + encodeURIComponent(zip);
    if (province) u += '&shipping_address[province]=' + encodeURIComponent(province);
    const r = await req(u, { headers: { Accept: 'application/json', Cookie: cookie } });
    let j = null; try { j = JSON.parse(r.text); } catch (e) {}
    rateUrls[label] = { status: r.status, json: j, raw: j ? undefined : r.text.slice(0, 300) };
    await sleep(4500);
  }
  ev.steps.shippingRatesUnder30 = rateUrls;

  // 5) add enough qty to cross $30, then rates again
  const price = parseFloat(chosen.price);
  const qtyNeeded = price > 0 ? Math.ceil(30 / price) : 2;
  await req(BASE + '/cart/change.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', Cookie: cookie }, body: JSON.stringify({ id: String(chosen.id).split('/').pop(), quantity: qtyNeeded }) });
  await sleep(1200);
  const cart2 = await req(BASE + '/cart.js', { headers: { Accept: 'application/json', Cookie: cookie } });
  let cartJson2 = null; try { cartJson2 = JSON.parse(cart2.text); } catch (e) {}
  ev.steps.cartJsOver30 = { quantitySet: qtyNeeded, status: cart2.status, json: cartJson2 };
  for (const [label, country, province, zip] of cases.slice(0, 2)) {
    let u = BASE + '/cart/shipping_rates.json?shipping_address[country]=' + encodeURIComponent(country) + '&shipping_address[zip]=' + encodeURIComponent(zip);
    if (province) u += '&shipping_address[province]=' + encodeURIComponent(province);
    const r = await req(u, { headers: { Accept: 'application/json', Cookie: cookie } });
    let j = null; try { j = JSON.parse(r.text); } catch (e) {}
    ev.steps['shippingRatesOver30_' + label] = { status: r.status, json: j };
    await sleep(4500);
  }

  // 6) checkout link reachability (GET only, no payment)
  const co = await req(BASE + '/checkout', { headers: { Cookie: cookie } });
  ev.steps.checkoutRedirect = { status: co.status, location: co.location, ms: co.ms };
  let coUrl = co.location ? (co.location.startsWith('http') ? co.location : new URL(co.location, BASE).href) : null;
  if (coUrl) {
    const page = await req(coUrl, { headers: { Cookie: cookie } });
    ev.steps.checkoutPage = { url: coUrl, status: page.status, finalLocation: page.location,
      title: (page.text.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || null,
      bytes: page.text.length,
      paymentHints: ['oceanpayment','afterpay','apple pay','applepay','google pay','googlepay','shop pay','shoppay','paypal','klarna','payment_method','payment-method'].filter(k => new RegExp(k, 'i').test(page.text)),
    };
    fs.writeFileSync(path.join(OUT, 'checkout-page.html'), page.text);
  }

  // 7) policies and pages
  const pages = ['/policies/shipping-policy', '/policies/refund-policy', '/policies/terms-of-service', '/policies/privacy-policy', '/pages/shipping-policy', '/pages/contact', '/pages/refund-policy', '/pages/faq'];
  ev.steps.pages = {};
  for (const p of pages) {
    const r = await req(BASE + p + '?cb=' + Date.now());
    const txt = r.status === 200 ? strip(r.text) : '';
    ev.steps.pages[p] = { status: r.status, location: r.location, textLen: txt.length, text: txt.slice(0, 6000), title: (r.text.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || null };
    if (r.status === 200) fs.writeFileSync(path.join(OUT, 'page' + p.replace(/\//g, '_') + '.html'), r.text);
    await sleep(700);
  }

  fs.writeFileSync(path.join(OUT, 'storefront-probe.json'), JSON.stringify(ev, null, 2));

  // summary
  console.log('== ROOT ==', JSON.stringify(ev.steps.root));
  console.log('== PASSWORD ==', JSON.stringify(ev.steps.passwordPage));
  console.log('== PRODUCTS ==', JSON.stringify(ev.steps.productsJson));
  console.log('== CHOSEN ==', JSON.stringify(chosen));
  console.log('== CART ADD ==', ev.steps.cartAdd.status, ev.steps.cartAdd.body.slice(0, 200));
  console.log('== CART.JS ==', JSON.stringify(ev.steps.cartJs.json || ev.steps.cartJs.status));
  for (const k of Object.keys(rateUrls)) console.log('== RATES', k, '==', JSON.stringify(rateUrls[k].json || rateUrls[k].status));
  console.log('== CART OVER30 ==', JSON.stringify(cartJson2 && { total: cartJson2.total_price, currency: cartJson2.currency, items: cartJson2.items.map(i => ({ q: i.quantity, p: i.price })) }));
  for (const k of Object.keys(ev.steps).filter(x => x.startsWith('shippingRatesOver30'))) console.log('== ', k, '==', JSON.stringify(ev.steps[k].json || ev.steps[k].status));
  console.log('== CHECKOUT REDIRECT ==', JSON.stringify(ev.steps.checkoutRedirect));
  console.log('== CHECKOUT PAGE ==', JSON.stringify(ev.steps.checkoutPage));
  for (const p of pages) console.log('== PAGE', p, '==', ev.steps.pages[p].status, 'len', ev.steps.pages[p].textLen, '|', ev.steps.pages[p].text.slice(0, 160));
})().catch(e => { console.log('ERR', e.stack || e.message); fs.writeFileSync(path.join(OUT, 'storefront-probe-error.json'), JSON.stringify({ error: String(e.stack || e.message), ev }, null, 2)); process.exit(1); });
