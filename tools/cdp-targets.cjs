
const http = require('http');
function getJSON(path) {
  return new Promise((resolve, reject) => {
    http.get({host:'127.0.0.1', port:9222, path}, res => {
      let d=''; res.on('data',c=>d+=c); res.on('end',()=>{ try{resolve(JSON.parse(d))}catch(e){reject(new Error(d.slice(0,150)))} });
    }).on('error', reject);
  });
}
(async()=>{
  try {
    const list = await getJSON('/json/list');
    console.log(JSON.stringify(list.map(t=>({id:t.id, type:t.type, url:(t.url||'').slice(0,110), title:(t.title||'').slice(0,70)})), null, 1));
  } catch(e) { console.log('ERR', e.message); }
})();
