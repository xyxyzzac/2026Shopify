
/**
 * watch-complete-payment.cjs — 首单 CompletePayment 抓包（等单模式，只读）
 * 用法:
 *   node watch-complete-payment.cjs [--minutes=180] [--port=9222] [--quiet]
 * 原理:
 *   连 Chrome CDP 浏览器级 WS → Target.setAutoAttach(flatten, waitForDebuggerOnStart=true)
 *   → 每个新 page/worker 先暂停 → Network.enable → Runtime.runIfWaitingForDebugger 放行
 *   → 监听 analytics.tiktok.com/api/v2/shopify_pixel，命中 CompletePayment/Purchase/PlaceAnOrder 落盘
 * 安全: 只读网络；不下单、不填表、不碰支付、不改站点。
 */
const fs = require("node:fs");
const path = require("node:path");

const args = {};
for (const a of process.argv.slice(2)) {
  const m = String(a).match(/^--([^=]+)(?:=(.*))?$/);
  if (m) args[m[1]] = m[2] === undefined ? true : m[2];
}
const PORT = parseInt(args.port || "9222", 10);
const MINUTES = parseFloat(args.minutes || "180");
const QUIET = !!args.quiet;
const OUT = __dirname;
const STATE = path.join(OUT, "status.json");
const EVLOG = path.join(OUT, "events.log");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const now = () => new Date().toISOString();
const log = (...a) => { if (!QUIET) console.log(...a); };

const state = { startedAt: now(), pid: process.pid, minutes: MINUTES, status: "starting", sessions: 0, tiktokEvents: [], completePayment: null, errors: [] };
const saveState = () => { try { fs.writeFileSync(STATE, JSON.stringify(state, null, 1)); } catch {} };
const logEvent = (o) => { try { fs.appendFileSync(EVLOG, JSON.stringify(o) + "\n"); } catch {} };

(async () => {
  const ver = await (await fetch("http://127.0.0.1:" + PORT + "/json/version")).json();
  log("BROWSER:", ver.Browser);
  const ws = new WebSocket(ver.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener("open", res); ws.addEventListener("error", () => rej(new Error("ws error"))); setTimeout(() => rej(new Error("ws connect timeout")), 15000); });
  log("WATCH-READY " + now() + " minutes=" + MINUTES);
  state.status = "watching"; saveState();

  let id = 0; const pending = new Map(); const seenPayloads = new Map();
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
    const i = ++id; const msg = { id: i, method, params }; if (sessionId) msg.sessionId = sessionId;
    ws.send(JSON.stringify(msg));
    pending.set(i, { res, rej });
    setTimeout(() => { if (pending.has(i)) { pending.delete(i); rej(new Error("timeout " + method)); } }, 30000);
  });

  const enableSession = async (sid, kind) => {
    state.sessions++;
    try { await send("Network.enable", { maxPostDataSize: 262144 }, sid); } catch {}
    try { await send("Runtime.enable", {}, sid); } catch {}
    if (kind === "page") { try { await send("Page.enable", {}, sid); } catch {} }
    // 关键 1：page/iframe 自己也要开 autoAttach，否则它们的 worker 子目标挂不上
    if (kind === "page" || kind === "iframe") {
      try { await send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }, sid); } catch {}
    }
    // 关键 2：worker 是暂停启动的，enable 完再放行，避免漏掉第一次上报
    try { await send("Runtime.runIfWaitingForDebugger", {}, sid); } catch {}
  };

  ws.addEventListener("message", async (ev) => {
    let m; try { m = JSON.parse(ev.data); } catch { return; }
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); return; }
    const meth = m.method, p = m.params || {}, envSid = m.sessionId || (p.sessionId || null);
    if (meth === "Target.attachedToTarget") {
      await enableSession(p.sessionId, p.targetInfo && p.targetInfo.type);
      return;
    }
    if (meth === "Network.requestWillBeSent") {
      const url = (p.request && p.request.url) || "";
      if (url.indexOf("analytics.tiktok.com/api/v2/shopify_pixel") === -1) return;
      let d = null; try { d = JSON.parse(p.request.postData || "{}"); } catch (e) { d = { __parseError: String(e) }; }
      const eventName = d.event || "(unknown)";
      const pageUrl = (d.context && d.context.page && d.context.page.url) || null;
      const props = d.properties || {};
      // 去重（同一事件可能因多 session 重复上报）
      const sig = eventName + "|" + (d.event_id || "") + "|" + (props.value === undefined ? "" : props.value) + "|" + (p.requestId || "");
      if (seenPayloads.has(sig)) return;
      seenPayloads.set(sig, Date.now());
      if (seenPayloads.size > 2000) { for (const [k, v] of seenPayloads) { if (Date.now() - v > 600000) seenPayloads.delete(k); } }
      state.tiktokEvents.push({ ts: now(), event: eventName, page: pageUrl });
      if (state.tiktokEvents.length > 500) state.tiktokEvents = state.tiktokEvents.slice(-500);
      saveState(); logEvent({ ts: now(), event: eventName, page: pageUrl });
      log("  [tiktok] " + eventName + "  " + String(pageUrl || "").slice(0, 90));
      const isCP = /completepayment|purchase|placeanorder/i.test(eventName) || props.order_id || props.orderId;
      if (isCP) {
        const file = path.join(OUT, "complete-payment-" + Date.now() + ".json");
        const rec = {
          capturedAt: now(), event: eventName, rawUrl: url, pageUrl, sessionId: envSid, fullPayload: d,
          summary: {
            has_value: Object.prototype.hasOwnProperty.call(props, "value"),
            value: props.value === undefined ? null : props.value,
            currency: props.currency === undefined ? null : props.currency,
            order_id: props.order_id === undefined ? null : props.order_id,
            event_id: d.event_id || null,
            content_id: props.content_id === undefined ? null : props.content_id,
          },
        };
        try { fs.writeFileSync(file, JSON.stringify(rec, null, 1)); } catch (e) { state.errors.push("write:" + e.message); }
        state.completePayment = { file, summary: rec.summary, capturedAt: rec.capturedAt }; saveState();
        console.log("\n*** COMPLETE PAYMENT CAPTURED ***\nfile: " + file);
        console.log(JSON.stringify(rec.summary, null, 1));
        console.log("value 缺失? " + (rec.summary.has_value && String(rec.summary.value || "").trim() !== "" ? "否（正常）" : "是（P0：价值出价失效，需立即上报）"));
        console.log("");
      }
      return;
    }
  });

  const attachBrowser = async (optsSid) => {
    try { await send("Target.setDiscoverTargets", { discover: true }, optsSid); } catch {}
    try { await send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }, optsSid); } catch (e) { state.errors.push("autoattach:" + e.message); }
  };
  await attachBrowser(undefined);
  // 已存在的 target：attach + 开 Network + 放行
  const ex = await send("Target.getTargets").catch(() => ({ targetInfos: [] }));
  for (const t of (ex.targetInfos || [])) {
    if (["page", "worker", "iframe", "service_worker", "shared_worker"].indexOf(t.type) === -1) continue;
    try { const r = await send("Target.attachToTarget", { targetId: t.targetId, flatten: true }, undefined); if (r && r.sessionId) await enableSession(r.sessionId, t.type); } catch {}
  }
  saveState();

  const deadline = Date.now() + MINUTES * 60000;
  while (Date.now() < deadline) {
    await sleep(15000);
    state.remainingSeconds = Math.round((deadline - Date.now()) / 1000); saveState();
    log("  ...watching remaining " + state.remainingSeconds + "s, events=" + state.tiktokEvents.length + (state.completePayment ? ", CP CAPTURED" : ""));
  }
  state.status = "finished"; state.endedAt = now(); saveState();
  console.log("WATCH-FINISHED " + now() + " events=" + state.tiktokEvents.length + " completePayment=" + (state.completePayment ? state.completePayment.file : "none"));
  process.exit(0);
})().catch(e => { state.status = "error"; state.errors.push(String((e && e.stack) || e)); saveState(); console.error("FATAL " + (e && e.stack ? e.stack : e)); process.exit(1); });
