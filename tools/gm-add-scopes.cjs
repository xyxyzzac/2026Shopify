#!/usr/bin/env node
// 在 dev dashboard「创建版本」页勾上指定 scope 并提交表单
// 用法: node tools/gm-add-scopes.cjs [--apply]
const HOST = 'http://127.0.0.1:9222';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const ADD = ['read_publications', 'write_publications', 'read_locations', 'read_inventory', 'write_inventory'];

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws error')); });
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params })); });
  return { ws, send };
}

const apply = process.argv.includes('--apply');
const URL_ = 'https://dev.shopify.com/dashboard/245653357/apps/452902780929/versions/new';

(async () => {
  const r = await fetch(`${HOST}/json/new?` + encodeURI(URL_), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(9000);

  const JS = `(function(){
    var want=${JSON.stringify(ADD)};
    var boxes={};document.querySelectorAll('input[type=checkbox]').forEach(function(e){boxes[e.value]=e;});
    var missing=[];var already=[];var newly=[];
    want.forEach(function(w){
      var e=boxes[w];
      if(!e){missing.push(w);return;}
      if(e.checked){already.push(w);return;}
      e.checked=true;
      e.dispatchEvent(new Event('input',{bubbles:true}));
      e.dispatchEvent(new Event('change',{bubbles:true}));
      newly.push(w);
    });
    var checkedNow=[].filter.call(document.querySelectorAll('input[type=checkbox]'),function(e){return e.checked;}).map(function(e){return e.value;});
    return JSON.stringify({missing:missing,already:already,newly:newly,checkedNow:checkedNow});
  })()`;
  const res = await send('Runtime.evaluate', { expression: JS, returnByValue: true });
  const out = res.result && res.result.result ? res.result.result.value : JSON.stringify(res.result).slice(0, 600);
  console.log('STEP1', out);

  if (!apply) { console.log('DRY_RUN — 加 --apply 才提交'); ws.close(); return; }

  await sleep(800);
  const SUBMIT = `(function(){
    var boxes=document.querySelectorAll('input[type=checkbox]');
    var f=boxes.length?boxes[0].form:null;
    if(!f) return 'NO_FORM';
    f.requestSubmit ? f.requestSubmit() : f.submit();
    return 'SUBMITTED action='+f.getAttribute('action')+' method='+f.getAttribute('method');
  })()`;
  const s = await send('Runtime.evaluate', { expression: SUBMIT, returnByValue: true });
  console.log('STEP2', s.result && s.result.result ? s.result.result.value : JSON.stringify(s.result).slice(0, 400));

  await sleep(8000);
  const after = await send('Runtime.evaluate', { expression: "JSON.stringify({url:location.href,body:(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,500)})", returnByValue: true });
  console.log('AFTER', after.result && after.result.result ? after.result.result.value : JSON.stringify(after.result).slice(0, 500));
  ws.close();
})();
