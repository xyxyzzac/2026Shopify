// D3-支付按钮实测（只读）：加购 → 结账页 → 记录实际出现的支付方式
// 不提交订单、不付款、不改任何数据。
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const OUT = path.join(DIR, 'payment-probe.json');
const BASE = 'https://wardrobeclear.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const VARIANT = 67879858176233; // P1 Corduroy Brown/S $9.90

// cookie jar（手动维护）
let jar = new Map();
function saveCookies(res) {
  const list = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : (res.headers.raw ? res.headers.raw()['set-cookie'] || [] : []);
  for (const c of list) {
    const [pair] = c.split(';');
    const idx = pair.indexOf('=');
    if (idx > 0) jar.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
  }
}
function cookieHeader() { return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; '); }

async function req(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    redirect: opts.redirect === undefined ? 'manual' : opts.redirect,
    headers: {
      'User-Agent': UA,
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      ...(cookieHeader() ? { Cookie: cookieHeader() } : {}),
      ...(opts.headers || {}),
    },
  });
  saveCookies(res);
  const text = await res.text();
  return { status: res.status, location: res.headers.get('location'), text, bytes: Buffer.byteLength(text) };
}

// 从结账页 HTML 里找支付方式痕迹
function scan(html) {
  const lower = html.toLowerCase();
  const marks = {
    applePay: /apple\s*pay/i.test(html),
    googlePay: /google\s*pay/i.test(html),
    klarna: /klarna/i.test(html),
    afterpay: /afterpay/i.test(html),
    diners: /diners/i.test(html),
    discover: /discover/i.test(html),
    jcb: /jcb/i.test(html),
    maestro: /maestro/i.test(html),
    amex: /american express|amex/i.test(html),
    paypal: /paypal/i.test(html),
    shopPay: /shop\s*pay/i.test(html),
    creditCard: /credit card|card number|卡号/i.test(html),
    oceanpayment: /oceanpayment/i.test(html),
    gatewayTags: [...new Set((html.match(/shopify-[a-z-]*(payment|gateway|wallet|button)[a-z-]*/gi) || []))].slice(0, 30),
    methodLabels: [...new Set((html.match(/(Apple Pay|Google Pay|Klarna|Afterpay|Credit card|Debit card|PayPal|Shop Pay)/gi) || []))].slice(0, 20),
    redirectedTo: null,
  };
  return { marks, lower: lower.length };
}

const countries = [
  { code: 'US', cc: 'US', province: 'CA', zip: '90001', lang: 'en-US' },
  { code: 'CA', cc: 'CA', province: 'ON', zip: 'M5V2T6', lang: 'en-CA' },
  { code: 'UK', cc: 'GB', province: 'England', zip: 'SW1A1AA', lang: 'en-GB' },
  { code: 'DE', cc: 'DE', province: 'Berlin', zip: '10115', lang: 'de-DE' },
];

(async () => {
  const out = { measuredAt: new Date().toISOString(), base: BASE, variant: VARIANT, countries: {}, steps: [] };
  const step = (k, v) => { out.steps.push({ at: new Date().toISOString(), step: k, ...v }); console.log(k, JSON.stringify(v).slice(0, 220)); };

  // 0. 清空购物车
  let r = await req(`${BASE}/cart/clear.js`, { method: 'POST', redirect: 'follow' });
  step('cart_clear', { status: r.status, bytes: r.bytes });

  // 1. 加购 1 件（$9.90 变体）
  r = await req(`${BASE}/cart/add.js`, {
    method: 'POST', redirect: 'follow',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: `id=${VARIANT}&quantity=1`,
  });
  step('cart_add', { status: r.status, bytes: r.bytes, body: r.text.slice(0, 300) });
  fs.writeFileSync(path.join(DIR, 'payment-cart-add.json'), r.text);

  // 2. 每国：请求 /cart 拿 checkout 链接 → 逐跳跟到结账页
  for (const c of countries) {
    const rec = { country: c.code, hops: [], final: null, statuses: [] };
    try {
      // 2a. 用 country 参数加购一次，让 market/currency 生效
      const addR = await req(`${BASE}/cart/add.js`, {
        method: 'POST', redirect: 'follow',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: `id=${VARIANT}&quantity=1&country=${c.cc}`,
      });
      rec.statuses.push({ url: '/cart/add.js?country=' + c.cc, status: addR.status });

      // 2b. 结账入口
      let url = `${BASE}/checkout?country=${c.cc}`;
      for (let hop = 0; hop < 4; hop++) {
        const res = await req(url, { redirect: 'manual' });
        rec.hops.push({ url, status: res.status, location: res.location, bytes: res.bytes });
        rec.statuses.push({ url, status: res.status });
        console.log(c.code, 'hop', hop, res.status, url.slice(0, 90), '->', (res.location || '').slice(0, 90));
        if (res.status >= 300 && res.status < 400 && res.location) {
          url = res.location.startsWith('http') ? res.location : BASE + res.location;
          continue;
        }
        rec.final = { url, status: res.status, ...scan(res.text) };
        fs.writeFileSync(path.join(DIR, `payment-checkout-${c.code}.html`), res.text);
        break;
      }
    } catch (e) {
      rec.error = String(e.message).slice(0, 200);
    }
    out.countries[c.code] = rec;
    fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
    await new Promise(res => setTimeout(res, 60000)); // 每国间隔 60s
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log('saved', OUT);
})();
