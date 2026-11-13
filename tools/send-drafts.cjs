const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json', 'utf8'));
const dir = process.argv[2];
const from = process.argv[3];
const pass = creds.accounts[from];
if (!pass) { console.error('no creds for', from); process.exit(2); }

const transport = nodemailer.createTransport({
  host: creds.smtpHost, port: creds.smtpPort, secure: true,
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
    try {
      const info = await transport.sendMail({ from: from, ...r });
      results.push({ file: f, to: d.to, ok: true, messageId: info.messageId, response: String(info.response || '').slice(0, 80) });
      console.log('SENT', f, '->', d.to);
    } catch (e) {
      results.push({ file: f, to: d.to, ok: false, error: String(e.message).slice(0, 200) });
      console.log('FAIL', f, e.message.slice(0, 120));
    }
    await new Promise((res) => setTimeout(res, 1500));
  }
  const out = '.tools/outbox-' + from.split('@')[1].split('.')[0] + '.json';
  fs.writeFileSync(out, JSON.stringify(results, null, 1));
  console.log('done; results ->', out);
})();
