const fs=require('fs'),crypto=require('crypto');
const body=fs.readFileSync('stores/wardrobeclear/data/fix/v3/faq-d27.html','utf8');
const vars={id:'gid://shopify/Page/166767722729',page:{body}};
fs.writeFileSync('stores/wardrobeclear/data/fix/v3/vars_faq_d27.json',JSON.stringify(vars));
console.log('body bytes',Buffer.byteLength(body,'utf8'),'sha256',crypto.createHash('sha256').update(body,'utf8').digest('hex'));
const before=fs.readFileSync('stores/wardrobeclear/data/fix/v3/live-faq.before.html','utf8');
console.log('before bytes',Buffer.byteLength(before,'utf8'),'sha256',crypto.createHash('sha256').update(before,'utf8').digest('hex'));
