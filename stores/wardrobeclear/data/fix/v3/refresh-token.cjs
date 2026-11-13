const fs=require('fs');
const STORE='xhj8pg-ir.myshopify.com';
const CLIENT_ID='7e9cb568cfd431c538f36d1ad3f2b4f6';
const tk=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8'));
(async()=>{
  const body={client_id:CLIENT_ID,grant_type:'refresh_token',refresh_token:tk.refresh_token};
  const r=await fetch('https://'+STORE+'/admin/oauth/access_token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const t=await r.text();
  console.log('status',r.status);
  if(!r.ok){console.log('FAIL',t.slice(0,400));return;}
  const j=JSON.parse(t);
  console.log('OK keys',Object.keys(j),'expires_in',j.expires_in,'scope_len',(j.scope||'').length);
  fs.writeFileSync('.tools/secrets/store-token.json',JSON.stringify(j,null,1));
  console.log('token saved');
})();
