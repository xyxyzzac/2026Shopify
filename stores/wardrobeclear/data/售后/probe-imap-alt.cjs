// 临时探测：IMAP 备选入口 TLS + 问候语（只读，不登录）
const tls = require('tls');

const targets = [
  { host: 'imap.share-email.com', port: 993, sni: 'imap.share-email.com' },
  { host: 'mail.share-email.com', port: 993, sni: 'mail.share-email.com' },
  { host: 'mail.share-email.com', port: 993, sni: 'imap.share-email.com' },
  { host: '172.65.225.8', port: 993, sni: 'imap.share-email.com' },
  { host: '108.162.193.105', port: 993, sni: 'imap.share-email.com' },
  { host: '172.64.33.105', port: 993, sni: 'imap.share-email.com' },
  { host: 'imap.share-email.com', port: 993, sni: 'mail.share-email.com' },
];

function probe(t) {
  return new Promise((resolve) => {
    const started = Date.now();
    let done = false;
    const finish = (r) => { if (!done) { done = true; resolve({ ...t, ms: Date.now() - started, ...r }); } };
    const sock = tls.connect({ host: t.host, port: t.port, servername: t.sni, rejectUnauthorized: false }, () => {
      // TLS 建立，等服务器问候语
      const timer = setTimeout(() => { finish({ ok: false, err: 'NO_GREETING_8s' }); sock.destroy(); }, 8000);
      sock.once('data', (d) => { clearTimeout(timer); finish({ ok: true, greet: d.toString('utf8').trim().slice(0, 120) }); sock.destroy(); });
    });
    const to = setTimeout(() => { finish({ ok: false, err: 'TIMEOUT_10s' }); sock.destroy(); }, 10000);
    sock.on('error', (e) => { clearTimeout(to); finish({ ok: false, err: e.code || e.message }); });
  });
}

(async () => {
  for (const t of targets) {
    const r = await probe(t);
    console.log(JSON.stringify(r));
  }
})();
