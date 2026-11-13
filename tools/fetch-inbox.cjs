// 拉取收件箱并分类（只读，不标已读、不回复）
// 用法: node tools/fetch-inbox.cjs <mailbox> [limit]
const fs = require('fs');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');

const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json', 'utf8'));
const user = process.argv[2];
const limit = Number(process.argv[3] || 20);
const pass = creds.accounts[user];
if (!pass) { console.error('未知邮箱:', user); process.exit(2); }

const SPAM_PATTERNS = [
  /you own this store\?/i, /can i (buy|purchase) from this store/i, /are you the owner/i,
  /whatsapp/i, /500\+ targeted visitors/i, /search visibility/i, /merchant service agreement/i,
  /reply \*?(help|review)\*?/i, /seo|backlink|guest post|link building/i,
  /web[- ]?review[- ]?team/i, /performanceinsight/i,
];
const mask = (s) => s
  .replace(/\b(?:\d[ -]?){13,19}\b/g, '[CARD]')
  .replace(/\+?\d[\d\s().-]{8,}\d/g, '[PHONE]');

function classify(from, subject, text) {
  const hay = (subject + ' ' + text).slice(0, 2000);
  if (SPAM_PATTERNS.some((r) => r.test(hay))) return 'spam';
  if (/order|refund|return|ship|deliver|size|track/i.test(hay)) return 'customer';
  return 'unknown';
}

(async () => {
  const client = new ImapFlow({ host: creds.host, port: creds.port, secure: true, auth: { user, pass }, logger: false, tls: { rejectUnauthorized: false } });
  await client.connect();
  const lock = await client.getMailboxLock('INBOX');
  const items = [];
  let total = 0;
  try {
    total = client.mailbox.exists;
    const start = Math.max(1, total - limit + 1);
    if (total > 0) {
      for await (const msg of client.fetch(start + ':*', { source: true })) {
        const m = await simpleParser(msg.source);
        const text = (m.text || '').replace(/\s+/g, ' ').trim();
        const from = m.from && m.from.value && m.from.value[0] ? m.from.value[0].address : '';
        const subject = m.subject || '';
        items.push({
          uid: msg.uid,
          date: m.date ? new Date(m.date).toISOString() : '',
          from, subject,
          category: classify(from, subject, text),
          snippet: mask(text.slice(0, 500)),
        });
      }
    }
  } finally { lock.release(); await client.logout(); }
  items.sort((a, b) => (a.date < b.date ? 1 : -1));
  const outDir = 'stores/' + (user.includes('wardrobe') ? 'wardrobeclear' : 'tz10ag-fj') + '/data/售后/inbox';
  fs.mkdirSync(outDir, { recursive: true });
  const file = outDir + '/' + new Date().toISOString().slice(0, 10) + '.json';
  const summary = { mailbox: user, total, categories: items.reduce((a, i) => { a[i.category] = (a[i.category] || 0) + 1; return a; }, {}), items };
  fs.writeFileSync(file, JSON.stringify(summary, null, 2));
  console.log(JSON.stringify({ mailbox: user, total, categories: summary.categories, file, items: items.map(i => ({ date: i.date.slice(0, 16), from: i.from, subject: i.subject.slice(0, 50), category: i.category })) }, null, 1));
})();
