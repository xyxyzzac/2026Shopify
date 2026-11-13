
const fs = require('fs');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync('.tools/secrets/mail-credentials.json', 'utf8'));
const user = 'support@glomyx.com';
const pass = creds.accounts[user];

(async () => {
  const client = new ImapFlow({ host: creds.host, port: creds.port, secure: true, auth: { user, pass }, logger: false, tls: { rejectUnauthorized: false } });
  await client.connect();
  const boxes = [];
  const boxList = await client.list();
  for (const b of boxList) {
    boxes.push({ path: b.path, specialUse: b.specialUse || '', flags: b.flags ? Array.from(b.flags) : [] });
  }
  console.log('MAILBOXES', JSON.stringify(boxes));

  const summary = { fetchedAt: new Date().toISOString(), user, boxes: {}, latest: {} };
  const dump = {};
  const targets = [];
  for (const b of boxes) {
    if (['\\Inbox','\\Sent','\\Drafts','\\Trash','\\Junk'].includes(b.specialUse)) targets.push([b.specialUse.replace('\\',''), b.path]);
  }
  if (!targets.find(t => t[0] === 'Inbox')) targets.push(['Inbox','INBOX']);
  const seen = new Set();
  for (const [name, path] of targets) {
    if (seen.has(name)) continue; seen.add(name);
    const box = await client.mailboxOpen(path, { readOnly: true });
    let lastDate = null, lastUid = null, lastFrom = null, lastSubject = null;
    let unread = null;
    try { const st = await client.status(path, { messages: true, unseen: true, uidNext: true }); unread = st.unseen; summary.boxes[name + ('(' + path + ')')] = { exists: box.exists, unseen: st.unseen, uidNext: st.uidNext }; }
    catch (e) { summary.boxes[name + '(' + path + ')'] = { exists: box.exists, unseen: null, err: e.message }; }
    if (box.exists > 0) {
      const msgs = [];
      for await (const m of client.fetch('1:*', { source: true, uid: true, flags: true })) {
        const p = await simpleParser(m.source);
        msgs.push({ uid: m.uid, date: p.date ? new Date(p.date).toISOString() : '', from: p.from && p.from.value && p.from.value[0] ? p.from.value[0].address : '', fromName: p.from && p.from.value && p.from.value[0] ? (p.from.value[0].name || '') : '', to: p.to ? [].concat(p.to.value || []).map(v => v.address) : [], subject: p.subject || '', messageId: p.messageId || '', inReplyTo: p.inReplyTo || '', text: (p.text || '').replace(/\r/g,''), flags: m.flags ? Array.from(m.flags) : [] });
      }
      msgs.sort((a,b)=>new Date(a.date)-new Date(b.date));
      const last = msgs[msgs.length-1];
      lastDate = last.date; lastUid = last.uid; lastFrom = last.from; lastSubject = last.subject;
      summary.latest[name] = { uid: last.uid, date: last.date, from: last.from, subject: last.subject };
      if (name === 'Inbox' || name === 'Sent' || name === 'Drafts' || name === 'Trash') dump[name] = msgs;
    }
    console.log('BOX', name, path, 'exists=', box.exists, 'unseen=', unread, 'latest=', lastDate, 'uid', lastUid);
  }
  await client.logout();
  fs.writeFileSync('.tools/gm-mail-recheck-2026-11-14T02.json', JSON.stringify({ summary, dump }, null, 1));
  console.log('SUMMARY', JSON.stringify(summary, null, 1));
})().catch(e => { console.error('ERR', e.message, e.stack); process.exit(1); });
