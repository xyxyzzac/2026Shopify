#!/usr/bin/env node
// 在 admin 页面里找按钮：遍历 shadow DOM 拿文本 + 坐标
// 用法: node tools/cdp-find.cjs <url> <waitMs> <textPattern>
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

const FIND_JS = (pat) => `(function(){
  var out=[];var re=new RegExp(${JSON.stringify(pat)});
  function walk(root){
    var els=root.querySelectorAll('*');
    for(var i=0;i<els.length;i++){
      var e=els[i];
      var t=(e.innerText||e.textContent||'').replace(/\\s+/g,' ').trim();
      if(t && t.length<40 && re.test(t) && e.children.length===0){
        var r=e.getBoundingClientRect();
        out.push({text:t,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:Math.round(r.width),h:Math.round(r.height)});
      }
      if(e.shadowRoot){ walk(e.shadowRoot); }
    }
  }
  walk(document);
  return JSON.stringify({url:location.href,count:out.length,items:out.slice(0,25)});
})()`;

(async () => {
  const url = process.argv[2];
  const wait = Number(process.argv[3] || 9000);
  const pat = process.argv[4] || '发布|Publish';
  const r = await fetch(`${HOST}/json/new?` + encodeURI(url), { method: 'PUT' });
  const t = await r.json();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await sleep(wait);
  const res = await send('Runtime.evaluate', { expression: FIND_JS(pat), returnByValue: true, awaitPromise: true });
  const val = res.result && res.result.result ? res.result.result.value : JSON.stringify(res.result).slice(0, 600);
  console.log(typeof val === 'string' ? val : JSON.stringify(val));
  ws.close();
  // 保留标签，方便下一步点击；需要关就 node tools/cdp-close.cjs <id>
  console.log('TARGET_ID', t.id);
})();
