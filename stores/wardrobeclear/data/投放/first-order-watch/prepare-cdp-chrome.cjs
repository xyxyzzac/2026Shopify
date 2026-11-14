
/**
 * prepare-cdp-chrome.cjs — 为"董事长在 CDP Chrome 里复测 CompletePayment"准备一个可直接付款的结账标签页
 * 只做准备动作：设 US 本地化、清空购物车、加 1 件 $9.90 商品、打开结账页、置前；
 * 不填表、不选支付、不下单。
 */
const CDP = "http://127.0.0.1:9222";
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const ver = await (await fetch(CDP + "/json/version")).json();
  const sleep2 = sleep;
  const ws = new WebSocket(ver.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener("open", res); ws.addEventListener("error", () => rej(new Error("ws"))); setTimeout(() => rej(new Error("to")), 10000); });
  let id = 0; const pend = new Map();
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; const m = { id: i, method, params }; if (sessionId) m.sessionId = sessionId; ws.send(JSON.stringify(m)); pend.set(i, { res, rej }); setTimeout(() => { if (pend.has(i)) { pend.delete(i); rej(new Error("to " + method)); } }, 20000); });
  ws.addEventListener("message", e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } });

  const tab = await (await fetch(CDP + "/json/new?about:blank", { method: "PUT" })).json();
  const att = await send("Target.attachToTarget", { targetId: tab.id, flatten: true });
  const sid = att.sessionId;
  await send("Page.enable", {}, sid); await send("Runtime.enable", {}, sid);
  const evalx = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }, sid); if (r.exceptionDetails) return { __err: String(r.exceptionDetails.text) }; return r.result ? r.result.value : null; };

  // 1) 打开 US 本地化首页
  await send("Page.navigate", { url: "https://wardrobeclear.com/?country=US&prep=" + Date.now() }, sid);
  await sleep2(9000);
  // 2) 清空购物车 + 加 1 件 $9.90（Corduroy Polo）
  const clear = await evalx("(async()=>{const r=await fetch('/cart/clear.js',{method:'POST'});return JSON.stringify({status:r.status});})()");
  await sleep2(800);
  const add = await evalx("(async()=>{const r=await fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:[{id:67879858176233,quantity:1}]})});const t=await r.text();return JSON.stringify({status:r.status,body:t.slice(0,200)});})()");
  await sleep2(1500);
  const cart = await evalx("(async()=>{const r=await fetch('/cart.js');const j=await r.json();return JSON.stringify({currency:j.currency,total_price:j.total_price,item_count:j.item_count,items:(j.items||[]).map(function(x){return {title:x.title.slice(0,50),price:x.price,quantity:x.quantity};})});})()");
  // 3) 打开结账页
  await send("Page.navigate", { url: "https://wardrobeclear.com/checkout" }, sid);
  await sleep2(14000);
  const href = await evalx("location.href");
  const lang = await evalx("document.documentElement.lang");
  // 4) 让标签页可识别 + 置前
  await evalx("document.title='【测试单·请在此完成付款】wardrobeclear Checkout'; 1");
  await send("Page.bringToFront", {}, sid).catch(() => {});
  await send("Target.activateTarget", { targetId: tab.id }).catch(() => {});
  const country = await evalx("(function(){var s=document.querySelector('select[name=\"countryCode\"]');return s?s.value:null;})()");
  console.log(JSON.stringify({ preparedAt: new Date().toISOString(), tabId: tab.id, clear, add, cart, checkoutUrl: href, lang, country, note: "标签页已置前；请勿关闭。脚本未填写任何字段、未选择支付方式、未下单。" }, null, 1));
  process.exit(0);
})().catch(e => { console.error("FATAL " + (e && e.stack ? e.stack : e)); process.exit(1); });
