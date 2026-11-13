const fs = require('fs');
const raw = fs.readFileSync('C:\\Users\\zachary.liu\\.dsh\\.credentials.yaml', 'utf8');
let key = '';
for (const line of raw.split(/\r?\n/)) {
  const m = line.match(/^\s*TECDOCLAUDE_API_KEY\s*:\s*(.+)$/);
  if (m) key = m[1].trim().replace(/^["']|["']$/g, '');
}
if (!key) { console.log('NO_KEY'); process.exit(0); }
console.log('key_len', key.length);
const bases = ['https://navos-mind-server-backend.tec-do.com'];
(async () => {
  for (const b of bases) {
    for (const path of ['/v1/models', '/models']) {
      try {
        const r = await fetch(b + path, { headers: { Authorization: 'Bearer ' + key, 'x-api-key': key } });
        const t = await r.text();
        console.log(b + path, '=>', r.status, t.slice(0, 500));
      } catch (e) { console.log(b + path, 'ERR', e.message.slice(0, 80)); }
    }
  }
})();
