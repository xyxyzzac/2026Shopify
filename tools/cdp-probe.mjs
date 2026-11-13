const ports = [40002, 10101, 9222];
for (const port of ports) {
  for (const path of ['/json/version', '/json/list', '/']) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 4000);
      const r = await fetch('http://127.0.0.1:' + port + path, { signal: ctrl.signal });
      clearTimeout(t);
      const txt = await r.text();
      console.log(port, path, '=>', r.status, txt.slice(0, 300).replace(/\s+/g, ' '));
    } catch (e) {
      console.log(port, path, 'ERR', String(e.message).slice(0, 80));
    }
  }
}
