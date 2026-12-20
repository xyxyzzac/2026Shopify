const fs = require('fs');
const nodemailer = require('nodemailer');
const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json', 'utf8'));
const draft = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const from = process.argv[3];
const pass = creds.accounts[from];
// MAIL_SMTP_HOST / MAIL_SMTP_PORT / MAIL_SMTP_SECURE 环境变量可覆盖（同 mail-send.cjs，2026-12-20）
const smtpHost = process.env.MAIL_SMTP_HOST || creds.smtpHost;
const smtpPort = Number(process.env.MAIL_SMTP_PORT || creds.smtpPort);
const smtpSecure = process.env.MAIL_SMTP_SECURE ? String(process.env.MAIL_SMTP_SECURE).toLowerCase() === 'true' : smtpPort === 465;
const transport = nodemailer.createTransport({ host: smtpHost, port: smtpPort, secure: smtpSecure, requireTLS: !smtpSecure, auth: { user: from, pass }, tls: { rejectUnauthorized: false } });
(async () => {
  const info = await transport.sendMail({ from, to: draft.to, subject: draft.subject, text: draft.text, inReplyTo: draft.inReplyTo, references: draft.inReplyTo });
  console.log('SENT', draft.to, info.messageId, String(info.response || '').slice(0, 60));
})();
