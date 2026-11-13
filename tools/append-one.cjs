const fs = require('fs');
const { ImapFlow } = require('imapflow');
const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json', 'utf8'));
const user = process.argv[2];
const d = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
function mime(d, from) {
  return ['From: ' + from, 'To: ' + d.to, 'Subject: ' + d.subject, 'Date: ' + new Date().toUTCString(),
    'Message-ID: <probe' + Date.now() + '@' + from.split('@')[1] + '>', 'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: 8bit', '', d.text].join('\r\n');
}
(async () => {
  const client = new ImapFlow({ host: creds.host, port: creds.port, secure: true, auth: { user, pass: creds.accounts[user] }, logger: false, tls: { rejectUnauthorized: false } });
  await client.connect();
  const boxes = await client.list();
  const sent = boxes.find((b) => /sent/i.test(b.specialUse || '') || /sent/i.test(b.name));
  await client.append(sent.path, mime(d, user), ['\\Seen']);
  console.log('appended to', sent.name);
  await client.logout();
})();
