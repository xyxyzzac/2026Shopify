const fs = require('fs');
const { ImapFlow } = require('imapflow');

const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json', 'utf8'));
const user = process.argv[2];
const draftsDir = process.argv[3];
const pass = creds.accounts[user];

function buildMime(d, from) {
  const lines = [
    'From: ' + from,
    'To: ' + d.to,
    'Subject: ' + d.subject,
    'Date: ' + new Date().toUTCString(),
    'Message-ID: <' + Date.now() + '.' + Math.random().toString(36).slice(2) + '@' + from.split('@')[1] + '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    d.text,
  ];
  return lines.join('\r\n');
}

(async () => {
  const client = new ImapFlow({ host: creds.host, port: creds.port, secure: true, auth: { user, pass }, logger: false, tls: { rejectUnauthorized: false } });
  await client.connect();
  const boxes = await client.list();
  const sent = boxes.find((b) => /sent|已发送/i.test(b.name) || /sent/i.test(b.specialUse || ''));
  console.log('folders:', boxes.map((b) => b.name + (b.specialUse ? '(' + b.specialUse + ')' : '')).join(', '));
  if (!sent) { console.log('NO_SENT_FOLDER'); await client.logout(); return; }
  console.log('using folder:', sent.name);
  const files = fs.readdirSync(draftsDir).filter((f) => f.endsWith('.json') && !/HOLD/.test(f));
  let n = 0;
  for (const f of files) {
    const d = JSON.parse(fs.readFileSync(draftsDir + '/' + f, 'utf8'));
    try {
      await client.append(sent.path, buildMime(d, user), ['\\Seen']);
      n++;
      console.log('appended', f);
    } catch (e) { console.log('append fail', f, e.message.slice(0, 100)); }
  }
  console.log('total appended:', n);
  await client.logout();
})();
