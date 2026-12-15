// CDP full-page screenshots + DOM assertions for Glomyx PDP 1:1 acceptance
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = Number(process.env.CDP_PORT || 9333);
const OUT = "stores/tz10ag-fj/素材/验收/2026-11-28-pdp-1to1";
const BASE = "https://glomyx.com/products/";
const PAGES = [
  { name: "brightmas", path: "brightmas-smart-balcony-lights" },
  { name: "camera", path: "glomyx-4k-64mp-flip-screen-digital-camera" },
];
const VIEWPORTS = [
  { tag: "desktop-1440", width: 1440, height: 900, mobile: false },
  { tag: "mobile-390", width: 390, height: 844, mobile: true },
];

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function waitPort() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return await r.json();
    } catch (e) {}
    await sleep(300);
  }
  throw new Error("chrome debug port not ready");
}

async function newTarget() {
  const r = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" });
  return await r.json();
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.onopen = () => res();
      this.ws.onerror = e => rej(e);
    });
    this.ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
      }
    };
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expr) {
    const r = await this.send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
    return r.result.value;
  }
  close() { try { this.ws.close(); } catch (e) {} }
}

const PROBE = `(function(){
  const vis = (el)=>{ if(!el) return false; const s=getComputedStyle(el); const r=el.getBoundingClientRect(); return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0; };
  const nows=[...document.querySelectorAll('.gmx-now')].map(e=>e.textContent.trim());
  const wass=[...document.querySelectorAll('.gmx-was')].map(e=>({t:e.textContent.trim(),shown:vis(e)}));
  const txt=(document.body.innerText||'');
  const priceRows=[...document.querySelectorAll('[data-type="_product-price"]')].filter(vis).length;
  const imgs=[...document.querySelectorAll('.hdt-product-media, [class*="media"] img')].slice(0,40);
  const main=document.querySelector('media-gallery, .hdt-product-media, [class*="product-media"]');
  const thumbs=[...document.querySelectorAll('.hdt-thumbnail, [class*="thumb"]')].filter(vis);
  let layout='unknown';
  if(main && thumbs.length){
    const mr=main.getBoundingClientRect(), tr=thumbs[0].getBoundingClientRect();
    if(tr.top>mr.bottom-5) layout='bottom';
    else if(tr.left<mr.left-5) layout='left';
    else if(tr.top>=mr.top && tr.left>=mr.left) layout='right-or-inside';
  }
  return {
    url: location.href,
    title: document.title,
    nows, wass, priceRows,
    hasWishlist: /Add to Wishlist/i.test(txt),
    hasCompare: /Add to Compare/i.test(txt),
    hasTabs: /Additional Information/i.test(txt),
    hasRelated: /People Also Bought/i.test(txt),
    hasRecently: /Recently Viewed/i.test(txt),
    hasRegularPrice: /Regular price/.test(txt),
    hasSalePrice: /Sale price/.test(txt),
    hasUnitPrice: /Unit price/.test(txt),
    hasPercentOff: /% OFF/.test(txt),
    hasI18nError: /I18n Error/.test(txt),
    hasPrivacyBody: /Last updated: November 15, 2026 glomyx/.test(txt),
    hasBuyNow: /Buy it now|Buy now/i.test(txt),
    atcLabel: (()=>{const b=[...document.querySelectorAll('button,[type=submit]')].find(x=>/add to cart/i.test(x.textContent||''));return b?b.textContent.trim():null;})(),
    thumbLayout: layout,
    thumbCount: thumbs.length,
    mainImgBox: main?{w:Math.round(main.getBoundingClientRect().width),h:Math.round(main.getBoundingClientRect().height)}:null,
    docHeight: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)
  };
})()`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const userDir = path.join(process.env.TEMP || "C:\\Windows\\Temp", "glomyx-cdp-" + Date.now());
  let chrome = null;
  let reuse = false;
  try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`); reuse = r.ok; } catch (e) {}
  if (!reuse) {
    chrome = spawn(CHROME, [
    "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${userDir}`,
    "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--hide-scrollbars",
    "--disable-features=Translate", "about:blank"
  ], { detached: false, stdio: "ignore" });
  }

  const results = [];
  try {
    const v = await waitPort();
    console.log("chrome:", v.Browser);
    for (const page of PAGES) {
      for (const vp of VIEWPORTS) {
        const tgt = await newTarget();
        const cdp = new CDP(tgt.webSocketDebuggerUrl);
        await cdp.send("Page.enable");
        await cdp.send("Runtime.enable");
        await cdp.send("Emulation.setDeviceMetricsOverride", {
          width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile
        });
        if (vp.mobile) {
          await cdp.send("Emulation.setUserAgentOverride", {
            userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
          });
        }
        const url = BASE + page.path + "?cb=" + Date.now();
        await cdp.send("Page.navigate", { url });
        await sleep(6000);
        // scroll to bottom to trigger lazy media, then back to top
        await cdp.evaluate("(async()=>{const h=document.documentElement.scrollHeight;for(let y=0;y<h;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}window.scrollTo(0,0);return h;})()");
        await sleep(2500);
        const probe = await cdp.evaluate(PROBE);
        const fullH = Math.min(await cdp.evaluate("Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)"), 30000);
        const shot = await cdp.send("Page.captureScreenshot", {
          format: "png", captureBeyondViewport: true,
          clip: { x: 0, y: 0, width: vp.width, height: fullH, scale: 1 }
        });
        const file = path.join(OUT, `${page.name}-${vp.tag}.png`);
        fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
        const rec = { page: page.name, viewport: vp.tag, file, bytes: fs.statSync(file).size, probe };
        results.push(rec);
        console.log(JSON.stringify(rec.probe));
        console.log("SHOT", file, rec.bytes + "B", "h=" + fullH);
        cdp.close();
        await fetch(`http://127.0.0.1:${PORT}/json/close/${tgt.id}`).catch(() => {});
        await sleep(500);
      }
    }
    fs.writeFileSync(path.join(OUT, "dom-probe.json"), JSON.stringify(results, null, 1));
  } finally {
    try { if (chrome) chrome.kill(); } catch (e) {}
  }
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
