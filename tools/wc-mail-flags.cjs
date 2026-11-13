// 只读：每个 uid 的 flags（不 STORE）
const fs=require('fs'), path=require('path');
const { ImapFlow } = require('imapflow');
const creds = JSON.parse(fs.readFileSync(path.join(__dirname,'..','.tools','secrets','mail-credentials.json'),'utf8'));
const user='support@wardrobeclear.com';
(async()=>{
 const c=new ImapFlow({host:creds.host,port:creds.port,secure:true,auth:{user,pass:creds.accounts[user]},logger:false,tls:{rejectUnauthorized:false}});
 await c.connect();
 const l=await c.getMailboxLock('INBOX',{readOnly:true});
 const rows=[];
 for await (const m of c.fetch('1:*',{uid:true,flags:true,envelope:true})) {
   rows.push({uid:m.uid, flags:Array.from(m.flags||[]), date:m.envelope?.date?new Date(m.envelope.date).toISOString():'', subject:(m.envelope?.subject||'').slice(0,60), from:m.envelope?.from?.[0]?.address||''});
 }
 l.release();
 const sl=await c.getMailboxLock('Sent',{readOnly:true});
 const sent=[];
 for await (const m of c.fetch('1:*',{uid:true,flags:true,envelope:true})) sent.push({uid:m.uid,date:m.envelope?.date?new Date(m.envelope.date).toISOString():'',to:m.envelope?.to?.[0]?.address||'',flags:Array.from(m.flags||[])});
 sl.release();
 await c.logout();
 const f=path.join(__dirname,'..','stores','wardrobeclear','data','售后','inbox','2026-11-14-0214-flags.json');
 fs.writeFileSync(f,JSON.stringify({fetchedAt:new Date().toISOString(),inbox:rows,sent},null,1));
 console.log(JSON.stringify({inbox:rows,sent},null,1));
})();
