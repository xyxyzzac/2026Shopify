
const fs = require("node:fs");
const path = require("node:path");
const CDP = "http://127.0.0.1:9222";
const OUT = "stores/wardrobeclear/data/投放/pixel-event-test";
fs.mkdirSync(OUT, { recursive: true });
const log = (...a) => console.log(...a);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); this.sessions = new Set();
    this.records = []; this.responses = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => {
      this.ws.addEventListener("open", res);
      this.ws.addEventListener("error", (e) => rej(new Error("ws error " + (e.message||""))));
      setTimeout(() => rej(new Error("ws connect timeout")), 15000);
    });
    this.ws.addEventListener("message", (ev) => this.onMessage(ev.data));
    return this;
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    const msg = { id, method, params };
    if (sessionId) msg.sessionId = sessionId;
    this.ws.send(JSON.stringify(msg));
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      setTimeout(() => { if (this.pending.has(id)) { this.pending.delete(id); rej(new Error("timeout " + method)); } }, 30000);
    });
  }
  onMessage(raw) {
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.id && this.pending.has(msg.id)) {
      const p = this.pending.get(msg.id); this.pending.delete(msg.id);
      if (msg.error) p.rej(new Error(msg.error.message || JSON.stringify(msg.error)));
      else p.res(msg.result);
      return;
    }
    const m = msg.method;
    if (m === "Target.attachedToTarget") {
      const s = msg.params.sessionId;
      this.sessions.add(s);
      log("  [attached] type=" + msg.params.targetInfo.type + " url=" + String(msg.params.targetInfo.url).slice(0, 100));
      this.send("Network.enable", { maxPostDataSize: 131072 }, s).catch(() => {});
      this.send("Runtime.enable", {}, s).catch(() => {});
      this.send("Runtime.runIfWaitingForDebugger", {}, s).catch(() => {});
      return;
    }
    if (m === "Network.requestWillBeSent") {
      const r = msg.params.request;
      const rec = {
        ts: new Date().toISOString(), sessionId: msg.params.sessionId || null,
        requestId: msg.params.requestId, url: r.url, method: r.method,
        postData: r.postData || null, headers: r.headers,
        initiator: (msg.params.initiator && msg.params.initiator.type) || null,
        wallClock: msg.params.wallTime || null,
      };
      this.records.push(rec);
      if (/tiktok|pixel|facebook|analytics|snapchat|monorail/i.test(r.url)) {
        log("  [req] " + r.method + " " + r.url.slice(0, 300));
        if (r.postData) log("        postData(" + r.postData.length + "B): " + String(r.postData).slice(0, 600));
      }
      return;
    }
    if (m === "Network.responseReceived") {
      this.responses.set(msg.params.requestId, msg.params.response.status);
      return;
    }
  }
  async enableAll(sessionId) {
    await this.send("Page.enable", {}, sessionId).catch(() => {});
    await this.send("Runtime.enable", {}, sessionId).catch(() => {});
    await this.send("Network.enable", { maxPostDataSize: 131072 }, sessionId).catch(() => {});
    await this.send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: false, flatten: true }, sessionId).catch((e) => log("  autoAttach fail: " + e.message));
  }
  async navigate(url, sessionId, waitMs = 6000) {
    log("NAV " + url);
    const r = await this.send("Page.navigate", { url }, sessionId).catch(e => ({ error: e.message }));
    log("  navigate -> " + JSON.stringify(r).slice(0, 200));
    await sleep(waitMs);
    return r;
  }
  hits(re) { return this.records.filter(r => re.test(r.url)); }
}

(async () => {
  // 1) new tab
  const tabRes = await fetch(CDP + "/json/new?about:blank", { method: "PUT" });
  const tab = await tabRes.json();
  log("TAB: " + JSON.stringify({ id: tab.id, url: tab.url, ws: String(tab.webSocketDebuggerUrl).slice(0, 80) }));
  const c = new CDPClient(tab.webSocketDebuggerUrl);
  await c.connect();
  log("connected to page target");
  await c.enableAll(undefined); // main page session (no sessionId)
  await sleep(1000);

  const EV = [];
  const phase = async (name) => { EV.push({ phase: name, at: new Date().toISOString() }); log("\n===== PHASE " + name + " ====="); };

  // 2) home
  await phase("home");
  await c.navigate("https://wardrobeclear.com/?cbt=" + Date.now(), undefined, 9000);
  const homeRecs = c.records.slice();

  // 3) product page
  await phase("product");
  const prodUrl = "https://wardrobeclear.com/products/fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants";
  await c.navigate(prodUrl, undefined, 9000);
  const afterProd = c.records.length;

  // 4) add to cart
  await phase("addToCart");
  const evalRes = await c.send("Runtime.evaluate", {
    expression: "(async()=>{const r=await fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:[{id:67879803814121,quantity:1}]})});const j=await r.json();return JSON.stringify({status:r.status, item_count:j.item_count, items:(j.items||[]).map(x=>({id:x.id,quantity:x.quantity,price:x.price,final_price:x.final_price}))});})()",
    awaitPromise: true, returnByValue: true,
  }, undefined).catch(e => ({ exceptionDetails: e.message }));
  log("  cart/add.js -> " + JSON.stringify(evalRes.result ? evalRes.result.value : evalRes).slice(0, 400));
  await sleep(8000);

  // 5) checkout
  await phase("checkout");
  const checkNav = await c.navigate("https://wardrobeclear.com/checkout", undefined, 12000);
  const finalUrl = await c.send("Runtime.evaluate", { expression: "location.href", returnByValue: true }, undefined).catch(() => null);
  const title = await c.send("Runtime.evaluate", { expression: "document.title", returnByValue: true }, undefined).catch(() => null);
  const bodyLen = await c.send("Runtime.evaluate", { expression: "document.body ? document.body.innerText.length : -1", returnByValue: true }, undefined).catch(() => null);
  log("  finalURL=" + (finalUrl && finalUrl.result ? finalUrl.result.value : "?"));
  log("  title=" + (title && title.result ? title.result.value : "?"));
  log("  bodyTextLen=" + (bodyLen && bodyLen.result ? bodyLen.result.value : "?"));

  // 6) also try a "test events" style extra dwell
  await sleep(6000);

  // summarize tiktok/analytics hits
  const interesting = c.records.filter(r => /tiktok|analytics\.tiktok|monorail|pixel/i.test(r.url));
  const evidence = {
    generatedAt: new Date().toISOString(),
    tab: { id: tab.id, url: tab.url },
    phases: EV,
    checkout: {
      navigate: checkNav,
      finalUrl: finalUrl && finalUrl.result ? finalUrl.result.value : null,
      title: title && title.result ? title.result.value : null,
      bodyTextLength: bodyLen && bodyLen.result ? bodyLen.result.value : null,
    },
    counts: { totalRequests: c.records.length, interesting: interesting.length },
    requests: c.records.map(r => ({
      ts: r.ts, sessionId: r.sessionId, requestId: r.requestId, method: r.method, url: r.url,
      postDataSize: r.postData ? r.postData.length : 0,
      postData: r.postData ? String(r.postData).slice(0, 20000) : null,
      initiator: r.initiator, status: c.responses.get(r.requestId) || null,
    })),
  };
  fs.writeFileSync(path.join(OUT, "cdp-network-trace.json"), JSON.stringify(evidence, null, 1));
  log("\nwrote " + path.join(OUT, "cdp-network-trace.json") + " (" + JSON.stringify(evidence).length + " chars)");

  // print tiktok-specific summary
  log("\n===== TIKTOK-RELATED REQUESTS =====");
  const tk = c.records.filter(r => /tiktok/i.test(r.url));
  log("count=" + tk.length);
  tk.forEach((r, i) => {
    log("[" + i + "] " + r.method + " " + r.url.slice(0, 260));
    if (r.postData) log("     post: " + String(r.postData).slice(0, 800));
  });
  process.exit(0);
})().catch(e => { console.error("FATAL " + (e && e.stack ? e.stack : e)); process.exit(1); });
