// 只读：文件夹列表 + 未读数 + 邮箱配置（不标记/不删/不发）
const fs = require('fs'); const path = require('path');
const { ImapFlow } = require('imapflow');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '.tools', 'secrets', 'mail-credentials.json'), 'utf8'));
const user = 'support@wardrobeclear.com';
(async () => {
  const c = new ImapFlow({ host: creds.host, port: creds.port, secure: true, auth: { user, pass: creds.accounts[user] }, logger: false, tls: { rejectUnauthorized: false } });
  await c.connect();
  const boxes = await c.list();
  const out = { folders: [] };
  for (const b of boxes) {
    try {
      const m = await c.mailboxOpen(b.path, { readOnly: true });
      const unseen = m.exists ? await c.search({ seen: false }, { uid: true }) : [];
      out.folders.push({ path: b.path, special: b.specialUse || '', exists: m.exists, unseen: unseen.length });
    } catch (e) { out.folders.push({ path: b.path, error: String(e.message) }); }
  }
  await c.logout();
  const f = path.join(__dirname, '..', 'stores', 'wardrobeclear', 'data', '售后', 'inbox', '2026-11-14-folders.json');
  fs.writeFileSync(f, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
})();
