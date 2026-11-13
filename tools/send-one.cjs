const fs = require('fs');
const nodemailer = require('nodemailer');
const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json', 'utf8'));
const draft = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const from = process.argv[3];
const pass = creds.accounts[from];
const transport = nodemailer.createTransport({ host: creds.smtpHost, port: creds.smtpPort, secure: true, auth: { user: from, pass }, tls: { rejectUnauthorized: false } });
(async () => {
  const info = await transport.sendMail({ from, to: draft.to, subject: draft.subject, text: draft.text, inReplyTo: draft.inReplyTo, references: draft.inReplyTo });
  console.log('SENT', draft.to, info.messageId, String(info.response || '').slice(0, 60));
})();
