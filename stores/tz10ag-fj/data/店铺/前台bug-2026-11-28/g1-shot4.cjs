// G1 step3: fresh-session preview screenshot after deleting JCkTRG / M84j8r / product_badges.
// Creates an isolated browser context (no cookies/cache), navigates the preview PDP, measures the
// buy-box column, captures a 1:1 clipped screenshot, and asserts the three blocks are gone.
const fs = require('fs');
const path = require('path');
const OUT = __dirname;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const EXPR = `(() => {
  const txt = document.body.innerText || '';
  const q = (s) => document.querySelector(s);
  const sc = q('.shipping-container');
  const fieldset = q('fieldset.hdt-product-form__input.is-style-color');
  const names = fieldset ? Array.from(fieldset.querySelectorAll('.hdt-form-color-name')) : [];
  const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) }; };
  const buyCol = q('.hdt-product__info, .hdt-product-info, .hdt-product__right') || (fieldset && fieldset.closest('div'));
  return JSON.stringify({
    url: location.href,
    title: (q('h1') || {}).innerText || null,
    previewBar: !!document.querySelector('#preview-bar-iframe, iframe[src*="preview-bar"]'),
    shippingText: sc ? sc.innerText.replace(/\\s+/g, ' ').trim().slice(0, 300) : null,
    shippingClass: sc ? sc.className : null,
    progressStyle: sc && sc.querySelector('.progress-fill') ? sc.querySelector('.progress-fill').getAttribute('style') : null,
    colorFieldsetType: fieldset ? fieldset.getAttribute('type') : null,
    colorNames: names.length,
    firstColorNames: names.slice(0, 3).map((n) => n.innerText.trim()),
    liveViewersCount: document.querySelectorAll('.live-viewers-count').length,
    viewersText: /people are viewing this right now/i.test(txt),
    addingToCartText: /people adding to cart now/i.test(txt),
    itemsSoldText: /items sold this month/i.test(txt),
    sellingFastText: /Selling fast!/i.test(txt),
    participantCount: /People participate in this offer/i.test(txt),
    new10: /NEW10/.test(txt),
    rects: { title: rect(q('.hdt-product__title, h1')), color: rect(fieldset), shipping: rect(sc), buyCol: rect(buyCol) }
  });
})()`;

function conn(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) {
        const { res, rej } = pending.get(m.id);
        pending.delete(m.id);
        m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
      }
    };
    const send = (method, params = {}, sessionId) =>
      new Promise((res, rej) => {
        const i = ++id;
        pending.set(i, { res, rej });
        ws.send(JSON.stringify({ id: i, method, params, sessionId }));
      });
    ws.onopen = () => resolve({ ws, send });
    ws.onerror = () => reject(new Error('ws error'));
    setTimeout(() => reject(new Error('ws open timeout')), 8000);
  });
}

(async () => {
  const hard = setTimeout(() => { console.error('HARD TIMEOUT'); process.exit(3); }, 180000);
  const v = await (await fetch('http://127.0.0.1:9222/json/version')).json();
  const { ws, send } = await conn(v.webSocketDebuggerUrl);

  const ctx = await send('Target.createBrowserContext', { disposeOnDetach: false });
  const t = await send('Target.createTarget', { url: 'about:blank', browserContextId: ctx.browserContextId });
  const a = await send('Target.attachToTarget', { targetId: t.targetId, flatten: true });
  const sid = a.sessionId;

  await send('Emulation.setUserAgentOverride', {
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36',
    acceptLanguage: 'en-GB,en;q=0.9'
  }, sid);
  await send('Emulation.setDeviceMetricsOverride', { width: 1460, height: 1600, deviceScaleFactor: 2, mobile: false }, sid);
  await send('Page.navigate', { url: 'https://tz10ag-fj.myshopify.com/products/glomyx-motor-scent?preview_theme_id=189060284504' }, sid);

  let page = null;
  for (let i = 0; i < 30; i++) {
    await sleep(1000);
    try {
      const r = await Promise.race([
        send('Runtime.evaluate', { expression: 'document.readyState + "|" + (document.querySelector(".shipping-container") ? 1 : 0)', returnByValue: true }, sid),
        sleep(8000).then(() => null)
      ]);
      if (r && r.result && r.result.value === 'complete|1') break;
    } catch (e) { /* context swap during load */ }
  }
  await sleep(2500);

  const ev = await send('Runtime.evaluate', { expression: EXPR, returnByValue: true }, sid);
  page = JSON.parse(ev.result.value);
  console.log('PAGE', JSON.stringify(page, null, 2));

  // clip = buy-box column (all three measured elements), padded 24px
  const els = [page.rects.title, page.rects.color, page.rects.shipping].filter(Boolean);
  const left = Math.max(0, Math.min(...els.map((x) => x.x)) - 24);
  const top = Math.max(0, Math.min(...els.map((x) => x.y)) - 24);
  const right = Math.max(...els.map((x) => x.x + x.w)) + 24;
  const bottom = Math.max(...els.map((x) => x.y + x.h)) + 24;
  const clip = { x: left, y: top, width: right - left, height: bottom - top, scale: 1 };
  console.log('CLIP', JSON.stringify(clip));

  await send('Emulation.setDeviceMetricsOverride', { width: 1460, height: Math.max(1200, top + clip.height + 100), deviceScaleFactor: 2, mobile: false }, sid);
  await sleep(1200);
  const shot = await send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true }, sid);
  const file = path.join(OUT, 'g1-preview', 'shot-4-buybox-after-kill.png');
  fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
  console.log('SHOT', file, fs.statSync(file).size);

  const checks = {
    shipping_is_29: /€29,00 away from free shipping/.test(page.shippingText || ''),
    shipping_says_29_threshold: /orders over €29,00/.test(page.shippingText || ''),
    no_dollar_sign: !/\$/.test(page.shippingText || ''),
    viewers_block_gone: page.liveViewersCount === 0 && page.viewersText === false,
    adding_block_gone: page.addingToCartText === false,
    items_sold_block_gone: page.itemsSoldText === false,
    selling_fast_gone: page.sellingFastText === false,
    offers_block_gone: page.participantCount === false && page.new10 === false,
    color_picker_block: page.colorFieldsetType === 'block',
    color_names_22: page.colorNames === 22
  };
  const report = { at: new Date().toISOString(), page, clip, file, checks, ALL_OK: Object.values(checks).every(Boolean) };
  fs.writeFileSync(path.join(OUT, 'g1-preview', 'step3-check.json'), JSON.stringify(report, null, 2));
  console.log('CHECKS', JSON.stringify(checks, null, 2));
  console.log('ALL_OK', report.ALL_OK);

  await send('Target.closeTarget', { targetId: t.targetId }).catch(() => {});
  clearTimeout(hard);
  ws.close();
  process.exit(report.ALL_OK ? 0 : 2);
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
