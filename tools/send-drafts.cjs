const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json', 'utf8'));
const dir = process.argv[2];
const from = process.argv[3];
const allowDup = process.argv.includes('--allow-dup');
const pass = creds.accounts[from];
if (!pass) { console.error('no creds for', from); process.exit(2); }

// 防重复：同一封（from+to+subject+正文 的 sha256）只允许发一次。
// 起因 2026-11-26：#1020 第一封回信因草稿目录里还留着旧文件被发了第二次。
const LEDGER = '.tools/sent-ledger.json';
const ledger = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, 'utf8')) : {};
const keyOf = (o) => crypto.createHash('sha256').update([o.from, o.to, o.subject || '', o.text || ''].join('\u0000')).digest('hex').slice(0, 32);

// MAIL_SMTP_HOST / MAIL_SMTP_PORT / MAIL_SMTP_SECURE 环境变量可覆盖（同 mail-send.cjs，2026-12-20）
const smtpHost = process.env.MAIL_SMTP_HOST || creds.smtpHost;
const smtpPort = Number(process.env.MAIL_SMTP_PORT || creds.smtpPort);
const smtpSecure = process.env.MAIL_SMTP_SECURE ? String(process.env.MAIL_SMTP_SECURE).toLowerCase() === 'true' : smtpPort === 465;
const transport = nodemailer.createTransport({
  host: smtpHost, port: smtpPort, secure: smtpSecure, requireTLS: !smtpSecure,
  auth: { user: from, pass },
  tls: { rejectUnauthorized: false },
});

(async () => {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !/HOLD/.test(f)).sort();
  const results = [];
  for (const f of files) {
    const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (d.status && /HOLD/.test(String(d.status))) { results.push({ file: f, skipped: 'HOLD' }); continue; }
    const r = {
      to: d.to, subject: d.subject, text: d.text,
      inReplyTo: d.inReplyTo || d.in_reply_to || undefined,
      references: d.inReplyTo || d.in_reply_to || undefined,
    };
    const k = keyOf({ from, ...r });
    if (!allowDup && ledger[k]) {
      results.push({ file: f, to: d.to, skipped: 'ALREADY_SENT', firstSentAt: ledger[k].sentAt, firstMessageId: ledger[k].messageId });
      console.log('SKIP(dup)', f, '->', d.to, 'already sent at', ledger[k].sentAt);
      continue;
    }
    try {
      const info = await transport.sendMail({ from: from, ...r });
      results.push({ file: f, to: d.to, ok: true, messageId: info.messageId, response: String(info.response || '').slice(0, 80) });
      ledger[k] = { sentAt: new Date().toISOString(), messageId: info.messageId, to: d.to, subject: d.subject || '', file: f };
      console.log('SENT', f, '->', d.to);
    } catch (e) {
      results.push({ file: f, to: d.to, ok: false, error: String(e.message).slice(0, 200) });
      console.log('FAIL', f, e.message.slice(0, 120));
    }
    await new Promise((res) => setTimeout(res, 1500));
  }
  fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 1));
  const out = '.tools/outbox-' + from.split('@')[1].split('.')[0] + '.json';
  fs.writeFileSync(out, JSON.stringify(results, null, 1));
  console.log('done; results ->', out);
})();
