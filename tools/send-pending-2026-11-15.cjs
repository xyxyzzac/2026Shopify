
const fs=require('fs'); const path=require('path');
const { simpleParser } = require('mailparser');
const nodemailer = require('nodemailer');

const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json','utf8'));
const FROM = 'support@wardrobeclear.com';
const pass = creds.accounts[FROM];
const dirs = ['stores/wardrobeclear/data/售后/drafts/2026-11-14-forwarded','stores/wardrobeclear/data/售后/drafts/2026-11-15'];
const map1 = JSON.parse(fs.readFileSync('.tools/msgids-batch1.json','utf8'));
const map2 = JSON.parse(fs.readFileSync('.tools/msgids-batch2.json','utf8'));

const A_IDX = [16,23,30,31,36,40,43,49,50];
const items = [];
for (const d of dirs) {
  for (const f of fs.readdirSync(d).sort()) {
    if (!f.endsWith('.json')) continue;
    const j = JSON.parse(fs.readFileSync(path.join(d,f),'utf8'));
    const batch = d.includes('11-15') ? 2 : 1;
    const msgid = batch === 1 ? map1[String(j.source_idx)] : map2[String(j.source_idx)];
    items.push({ file: path.join(d,f), dir: d, name: f, batch, msgid, ...j });
  }
}
// order: A first (batch1 A), then B (batch1), then batch2
const order = (x) => x.batch === 1 ? (A_IDX.includes(Number(x.source_idx)) ? 0 : 1) : 2;
items.sort((a,b) => order(a)-order(b) || Number(a.source_idx)-Number(b.source_idx));
console.log('TOTAL TO SEND', items.length);

const transport = nodemailer.createTransport({
  host: creds.smtpHost, port: creds.smtpPort, secure: true,
  auth: { user: FROM, pass },
  tls: { rejectUnauthorized: false },
});

(async()=>{
  const results = [];
  let n = 0;
  for (const it of items) {
    n++;
    const rec = { n, file: it.name, batch: it.batch, idx: it.source_idx, to: it.to, subject: it.subject, lang: it.lang };
    try {
      const info = await transport.sendMail({
        from: FROM, to: it.to, subject: it.subject, text: it.text,
        inReplyTo: it.msgid || undefined, references: it.msgid || undefined,
      });
      rec.ok = true; rec.messageId = info.messageId;
      rec.response = String(info.response||'').slice(0,100);
      it.ready_to_send = true; it.status = 'SENT'; it.sent_at = new Date().toISOString(); it.sent_message_id = info.messageId;
      it.in_reply_to = it.msgid || '';
      fs.writeFileSync(it.file, JSON.stringify(it, null, 2) + '\n', 'utf8');
      console.log('SENT', n, it.to, info.messageId);
    } catch (e) {
      rec.ok = false; rec.error = String(e.message).slice(0,200);
      console.log('FAIL', n, it.to, e.message.slice(0,120));
    }
    results.push(rec);
    await new Promise(r => setTimeout(r, 2500));
  }
  fs.writeFileSync('.tools/outbox-wardrobeclear-2026-11-15.json', JSON.stringify(results, null, 1));
  const ok = results.filter(r=>r.ok).length;
  console.log('DONE ok=', ok, 'fail=', results.length-ok);
})();
