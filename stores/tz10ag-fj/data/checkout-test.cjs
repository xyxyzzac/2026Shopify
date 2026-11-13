// Checkout chain test (read-only, no order submit).
const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const BASE = 'https://glomyx.com';
const VARIANT = { numericId: 68123666153560, gid: 'gid://shopify/ProductVariant/68123666153560', title: 'Glomyx Christmas Light (BUY 1)', expectedPrice: 28.98 };
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
let cookie = '';
async function req(url, opts, tries) {
  opts = opts || {}; tries = tries || 4;
  for (let i = 1; i <= tries; i++) {
    const headers = Object.assign({ 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, opts.headers || {});
    if (cookie) headers['Cookie'] = cookie;
    const r = await fetch(url, { method: opts.method || 'GET', headers: headers, body: opts.body, redirect: 'manual' });
    const setc = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
    if (setc.length) cookie = setc.map(function(c){ return c.split(';')[0]; }).join('; ');
    const text = await r.text();
    if (r.status === 429 && i < tries) { console.log('  429 ' + url + ' retry ' + i); await sleep(15000); continue; }
    return { url: url, status: r.status, location: r.headers.get('location'), text: text, len: text.length };
  }
}
async function follow(url, max) {
  let cur = url, chain = [];
  for (let i = 0; i < max; i++) {
    const r = await req(cur);
    chain.push({ url: cur, status: r.status, location: r.location });
    if (r.status >= 300 && r.status < 400 && r.location) { cur = r.location.indexOf('http') === 0 ? r.location : BASE + r.location; await sleep(3000); continue; }
    return { finalUrl: cur, finalStatus: r.status, chain: chain, text: r.text };
  }
  return { finalUrl: cur, finalStatus: null, chain: chain, text: '' };
}
(async () => {
  const out = { testedAt: new Date().toISOString(), variant: VARIANT, steps: [] };
  // 1) root cookie
  const root = await req(BASE + '/');
  out.steps.push({ step: 'root', status: root.status, len: root.len, cookie: cookie.slice(0, 80) });
  await sleep(4000);
  // 2) product page price check
  const prod = await follow(BASE + '/products/glomyx-e2-84-a2-christmas-light', 3);
  out.steps.push({ step: 'product-page', finalStatus: prod.finalStatus, chain: prod.chain, hasPrice2898: /28[.,]98/.test(prod.text), hasEuro: prod.text.indexOf('\u20ac') >= 0 });
  await sleep(4000);
  // 3) add to cart
  const add = await req(BASE + '/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify({ id: VARIANT.numericId, quantity: 1 }) });
  out.steps.push({ step: 'cart-add', status: add.status, bodyHead: add.text.slice(0, 400) });
  await sleep(4000);
  // 4) cart.js
  const cart = await req(BASE + '/cart.js', { headers: { 'Accept': 'application/json' } });
  let cartJson = null; try { cartJson = JSON.parse(cart.text); } catch (e) {}
  out.cart = cartJson ? { item_count: cartJson.item_count, total_price: cartJson.total_price, currency: cartJson.currency, items: cartJson.items.map(function(i){ return { title: i.title, price: i.price, quantity: i.quantity }; }) } : { status: cart.status, text: cart.text.slice(0, 300) };
  await sleep(4000);
  // 5) shipping rates for countries
  const countries = [['US','California','90001'],['DE','','10115'],['GB','','SW1A 1AA'],['AU','','2000'],['JP','','100-0001']];
  out.shippingRates = [];
  for (const c of countries) {
    const qs = '/cart/shipping_rates.json?shipping_address[country]=' + c[0] + '&shipping_address[zip]=' + encodeURIComponent(c[2]) + (c[1] ? '&shipping_address[province]=' + encodeURIComponent(c[1]) : '');
    const r = await req(BASE + qs, { headers: { 'Accept': 'application/json' } });
    let parsed = null; try { parsed = JSON.parse(r.text); } catch (e) {}
    out.shippingRates.push({ country: c[0], status: r.status, rates: parsed && parsed.shipping_rates ? parsed.shipping_rates.map(function(x){ return { name: x.name, price: x.price, currency: x.currency }; }) : null, raw: parsed ? undefined : r.text.slice(0, 200) });
    console.log('rates ' + c[0] + ': ' + JSON.stringify(out.shippingRates[out.shippingRates.length - 1]));
    await sleep(5000);
  }
  // 6) checkout page
  const co = await follow(BASE + '/checkout', 6);
  out.checkout = { finalUrl: co.finalUrl, finalStatus: co.finalStatus, chain: co.chain,
    hasPaymentSection: /Payment|payment method|Pay now|Complete order/i.test(co.text),
    noPaymentWarning: /isn.t accepting payments|no payment methods|payment method.*not available/i.test(co.text),
    hasCountrySelector: /country/i.test(co.text),
    countryOptionsSample: (co.text.match(/value="(US|DE|GB|AU|JP|CA|FR|IT|ES)"/g) || []).slice(0, 20),
    hasEuro: co.text.indexOf('\u20ac') >= 0,
    price2898Seen: /28[.,]98/.test(co.text),
    htmlLen: co.text.length };
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-checkout-test.json', JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ cart: out.cart, checkout: out.checkout, rates: out.shippingRates }, null, 1).slice(0, 4000));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });