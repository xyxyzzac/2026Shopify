// 只读全量拉信（PEEK，不标已读/不删/不发）
// 用法: node tools/wc-mail-pull.cjs <mailbox> [outfile]
const fs = require('fs');
const path = require('path');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '.tools', 'secrets', 'mail-credentials.json'), 'utf8'));
const user = process.argv[2] || 'support@wardrobeclear.com';
const pass = creds.accounts[user];
if (!pass) { console.error('未知邮箱', user); process.exit(2); }
const outfile = process.argv[3] || path.join(__dirname, '..', 'stores', 'wardrobeclear', 'data', '售后', 'inbox', '2026-11-14-full.json');

(async () => {
  // 2026-11-25 故障：中间设备对 imap.share-email.com 的 SNI 重置/丢弃握手，
  // 但换 servername=share-email.com 连同一台服务器可以登录（证书是 *.share-email.com 通配）。
  // 所以先按常规连，失败后自动用通配 SNI 重试一次。
  const host = process.env.IMAP_HOST || creds.host;
  const port = Number(process.env.IMAP_PORT) || creds.port;
  const makeClient = (sni) => {
    const tlsOpts = { rejectUnauthorized: false };
    if (sni) tlsOpts.servername = sni;
    return new ImapFlow({ host, port, secure: true, auth: { user, pass }, logger: false, tls: tlsOpts });
  };
  let c = makeClient(process.env.IMAP_SNI);
  try {
    await c.connect();
  } catch (e1) {
    console.error('[imap] 常规连接失败:', e1.code || e1.message, '→ 用 SNI=share-email.com 重试');
    try { c.close(); } catch {}
    c = makeClient('share-email.com');
    await c.connect();
  }
  const lock = await c.getMailboxLock('INBOX');
  const total = c.mailbox.exists;
  const rows = [];
  for await (const msg of c.fetch('1:*', { source: true })) {
    const m = await simpleParser(msg.source);
    const h = m.headers;
    rows.push({
      uid: msg.uid,
      seq: msg.seq,
      date: m.date ? new Date(m.date).toISOString() : '',
      from: m.from?.value?.[0]?.address || '',
      fromName: m.from?.value?.[0]?.name || '',
      replyTo: m.replyTo?.value?.[0]?.address || '',
      returnPath: m.headers.get('return-path') || '',
      messageId: m.messageId || '',
      inReplyTo: m.inReplyTo || '',
      references: (Array.isArray(m.references) ? m.references.join(' ') : (m.references || '')),
      subject: m.subject || '',
      authResults: String(m.headers.get('authentication-results') || ''),
      dkim: String(m.headers.get('dkim-signature') || '').slice(0, 300),
      received: String(m.headers.get('received') || '').slice(0, 600),
      text: (m.text || '').replace(/\r/g, '').trim(),
      htmlLinks: Array.isArray(m.html) ? (m.html.match(/href="([^"]+)"/g) || []).slice(0, 15) : (String(m.html || '').match(/href="([^"]+)"/g) || []).slice(0, 15),
      attachments: (m.attachments || []).map(a => ({ filename: a.filename, size: a.size, contentType: a.contentType })),
    });
  }
  lock.release();
  await c.logout();
  fs.mkdirSync(path.dirname(outfile), { recursive: true });
  fs.writeFileSync(outfile, JSON.stringify({ mailbox: user, total, fetchedAt: new Date().toISOString(), rows }, null, 1));
  console.log(JSON.stringify({ mailbox: user, total, outfile, count: rows.length }, null, 1));
})();
