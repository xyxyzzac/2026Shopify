
const fs=require('fs'); const path=require('path');
const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname,'..','.tools','secrets','mail-credentials.json'),'utf8'));
(async()=>{
  const user='support@wardrobeclear.com';
  const c = new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user,pass:creds.accounts[user]},logger:false,tls:{rejectUnauthorized:false}});
  await c.connect();
  const lock=await c.getMailboxLock('INBOX');
  for await (const msg of c.fetch('10',{source:true})) {
    const m=await simpleParser(msg.source);
    console.log('FROM:', JSON.stringify(m.from?.value), 'TO:', JSON.stringify(m.to?.value), 'SUBJ:', m.subject, 'DATE:', m.date);
    console.log('HEADERS from:', m.headers?.get('from'), 'reply-to:', m.headers?.get('reply-to'));
    console.log('ATTACHMENTS:', (m.attachments||[]).map(a=>({filename:a.filename, ctype:a.contentType, size:a.size})));
    console.log('HTML len:', (m.html||'').length, 'TEXT len:', (m.text||'').length);
    console.log('TEXT RAW:', JSON.stringify((m.text||'').slice(0,1500)));
    const html=(m.html||'');
    const stripped=html.replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
    console.log('HTML STRIPPED:', stripped.slice(0,2500));
  }
  lock.release(); await c.logout();
})();
