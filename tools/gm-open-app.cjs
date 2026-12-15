// 打开 gm-ops 应用详情页（只读 dump，不点任何"更新/授权"按钮）
const HOST = 'http://127.0.0.1:9222';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  return { ws, send };
}
const ev = async (send, js) => {
  const r = await send('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true });
  return r.result && r.result.result ? r.result.result.value : JSON.stringify(r.result).slice(0, 500);
};
(async () => {
  const r = await fetch(`${HOST}/json/new?` + encodeURI('https://admin.shopify.com/store/tz10ag-fj/settings/apps'), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(12000);
  const clickRes = await ev(send, `(function(){
    var els=[].slice.call(document.querySelectorAll('a,button,tr,div')).filter(function(e){return /^gm-ops/.test((e.innerText||'').trim());});
    if(!els.length) return 'NO_EL';
    var el=els[0];
    var a=el.closest('a')||el.querySelector('a');
    if(a&&a.href){ a.click(); return 'CLICK_A '+a.href; }
    el.click(); return 'CLICK_EL '+el.tagName+' '+(el.innerText||'').trim().slice(0,60);
  })()`);
  console.log('CLICK', clickRes);
  await sleep(9000);
  console.log('URL', await ev(send, 'location.href'));
  console.log('--- TEXT ---');
  console.log((await ev(send, `(document.body.innerText||'').slice(0,1800)`)));
  ws.close();
})();
