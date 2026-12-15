// Full-page screenshots of the two Glomyx PDPs + DOM assertions, using an existing Chrome tab (port 9222).
const fs = require("fs");
const path = require("path");
const OUT = path.resolve("stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1");
fs.mkdirSync(OUT, { recursive: true });
const THEME = "189062381656";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function conn(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0; const pending = new Map();
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
    };
    const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
    ws.onerror = () => reject(new Error("ws error"));
    ws.onopen = () => resolve({ ws, send });
  });
}
const withTimeout = (p, ms) => Promise.race([p, sleep(ms).then(() => ({ __timeout: true }))]);

const PROBE = `(() => {
  const vis = (el)=>{ if(!el) return false; const s=getComputedStyle(el); const r=el.getBoundingClientRect(); return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0; };
  const txt = document.body.innerText || '';
  const nows=[...document.querySelectorAll('.gmx-now')].map(e=>e.textContent.trim());
  const wass=[...document.querySelectorAll('.gmx-was')].map(e=>({t:e.textContent.trim(),shown:vis(e)}));
  const thumbs=[...document.querySelectorAll('[class*="thumb"]')].filter(vis);
  const main=document.querySelector('.hdt-product__media, media-gallery, [class*="product-media"]');
  let layout='unknown';
  if(main && thumbs.length){
    const mr=main.getBoundingClientRect(), tr=thumbs[0].getBoundingClientRect();
    const dx=Math.abs((tr.left+tr.width/2)-(mr.left+mr.width/2)), dy=Math.abs((tr.top+tr.height/2)-(mr.top+mr.height/2));
    layout = dy>dx ? 'bottom' : (tr.left < mr.left ? 'left' : 'right');
  }
  const atc=(()=>{const b=[...document.querySelectorAll('button,[type=submit]')].find(x=>/add to cart/i.test(x.textContent||''));return b?b.textContent.replace(/\\s+/g,' ').trim():null;})();
  return {
    url: location.href, title: document.title,
    previewBar: !!document.querySelector('iframe[src*="preview-bar"]'),
    nows, wass,
    priceRowsVisible: [...document.querySelectorAll('[data-type="_product-price"]')].filter(vis).length,
    hasWishlist: /Add to Wishlist/i.test(txt), hasCompare: /Add to Compare/i.test(txt),
    hasTabs: /Additional Information/i.test(txt), hasRelated: /People Also Bought/i.test(txt),
    hasRecently: /Recently Viewed/i.test(txt),
    hasRegularPrice: /Regular price/.test(txt), hasSalePrice: /Sale price/.test(txt),
    hasUnitPrice: /Unit price/.test(txt), hasPercentOff: /% OFF/.test(txt),
    hasI18nError: /I18n Error/.test(txt),
    hasPrivacyBody: /Last updated: November 15, 2026 glomyx/.test(txt),
    hasBuyNow: /Buy it now|Buy now/i.test(txt),
    hasWorldwide: /We ship worldwide/.test(txt),
    hasOurProcessing: /3 business days after payment is confirmed/.test(txt),
    hasOldShipping: /2–5 working days|7–14 working days|most European countries/.test(txt),
    atc, thumbLayout: layout, thumbCount: thumbs.length,
    docHeight: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)
  };
})()`;

const PAGES = [
  { name: "brightmas", url: "https://glomyx.com/products/brightmas-smart-balcony-lights" },
  { name: "camera", url: "https://glomyx.com/products/glomyx-4k-64mp-flip-screen-digital-camera" },
];
const VIEWPORTS = [
  { tag: "desktop-1440", width: 1440, height: 900, mobile: false },
  { tag: "mobile-390", width: 390, height: 844, mobile: true },
];

(async () => {
  const hard = setTimeout(() => { console.error("HARD TIMEOUT"); process.exit(3); }, 420000);
  const list = await (await fetch("http://127.0.0.1:9222/json/list")).json();
  const tabs = list.filter((t) => t.type === "page" && /glomyx\.com\/products\//.test(t.url));
  if (tabs.length < 2) throw new Error("need 2 glomyx product tabs, have " + tabs.length);
  const results = [];

  for (const page of PAGES) {
    const tab = tabs.find((t) => t.url.includes(page.url.split("/products/")[1])) || tabs[0];
    console.log("TAB for", page.name, tab.id, tab.url.slice(0, 70));
    const { ws, send } = await conn(tab.webSocketDebuggerUrl);
    await send("Page.enable").catch(() => {});
    await send("Runtime.enable").catch(() => {});
    for (const vp of VIEWPORTS) {
      await send("Emulation.setDeviceMetricsOverride", { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile });
      if (vp.mobile) {
        await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
      } else {
        await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36" });
      }
      const url = page.url + "?preview_theme_id=" + THEME + "&cb=" + Date.now();
      send("Page.navigate", { url }).catch(() => {});
      let ok = false;
      for (let i = 0; i < 60; i++) {
        await sleep(1000);
        try {
          const r = await withTimeout(send("Runtime.evaluate", { expression: 'document.readyState + "|" + (document.querySelector(".gmx-price") ? 1 : 0)', returnByValue: true }), 4000);
          if (r && r.result && /^complete\|1$/.test(r.result.value)) { ok = true; break; }
        } catch (e) {}
      }
      await sleep(2500);
      await send("Runtime.evaluate", { expression: "(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=700){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,50));}window.scrollTo(0,0);await new Promise(r=>setTimeout(r,600));return h;})()", awaitPromise: true }).catch(() => {});
      await sleep(1500);
      const probe = await send("Runtime.evaluate", { expression: PROBE, returnByValue: true });
      const p = JSON.parse(probe.result.value);
      const fullH = Math.min(p.docHeight, 28000);
      await send("Emulation.setDeviceMetricsOverride", { width: vp.width, height: fullH, deviceScaleFactor: 1, mobile: vp.mobile });
      await sleep(1200);
      const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: vp.width, height: fullH, scale: 1 }, captureBeyondViewport: true });
      const file = path.join(OUT, `${page.name}-${vp.tag}.png`);
      fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
      const rec = { page: page.name, viewport: vp.tag, loaded: ok, file, bytes: fs.statSync(file).size, viewportHeight: fullH, probe: p };
      results.push(rec);
      console.log("SHOT", page.name, vp.tag, rec.bytes + "B", "h=" + fullH, "loaded=" + ok);
      console.log("PROBE", JSON.stringify(p));
      // restore viewport for next round
      await send("Emulation.setDeviceMetricsOverride", { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile });
    }
    ws.close();
  }
  const all = results.flatMap((r) => [r.probe]);
  const summary = {
    shots: results.map((r) => ({ file: r.file, bytes: r.bytes, viewport: r.viewport, page: r.page })),
    checks: {
      price_ok_brightmas: all.filter((p) => /brightmas/.test(p.url)).every((p) => p.nows.length === 1 && p.wass.length === 1),
      was_159_on_brightmas: all.filter((p) => /brightmas/.test(p.url)).every((p) => p.wass.some((w) => /159,99/.test(w.t))),
      camera_was_142: all.filter((p) => /camera/.test(p.url)).every((p) => p.wass.some((w) => /142,00/.test(w.t))),
      no_regular_sale_unit_off: all.every((p) => !p.hasRegularPrice && !p.hasSalePrice && !p.hasUnitPrice && !p.hasPercentOff),
      no_tabs_related_recently: all.every((p) => !p.hasTabs && !p.hasRelated && !p.hasRecently),
      no_wishlist_compare: all.every((p) => !p.hasWishlist && !p.hasCompare),
      no_i18n_error: all.every((p) => !p.hasI18nError),
      thumbs_bottom: all.every((p) => p.thumbLayout === "bottom"),
      policy_text_present: all.filter((p) => /brightmas/.test(p.url)).every((p) => p.hasWorldwide && p.hasOurProcessing && !p.hasOldShipping),
      buy_now_present: all.every((p) => p.hasBuyNow),
    },
  };
  summary.ALL_OK = Object.values(summary.checks).every(Boolean);
  fs.writeFileSync(path.join(OUT, "dom-probe.json"), JSON.stringify({ summary, results }, null, 1));
  console.log("CHECKS", JSON.stringify(summary.checks, null, 1));
  console.log("ALL_OK", summary.ALL_OK);
  clearTimeout(hard);
  process.exit(0);
})().catch((e) => { console.error("ERR", e.message); process.exit(1); });
