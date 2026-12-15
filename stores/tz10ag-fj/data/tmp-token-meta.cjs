const fs=require('fs');
for(const f of ['.tools/secrets/store-token-glomyx.json','.tools/secrets/store-token-eu.json','.tools/secrets/glomyx-app-client-id.json','.tools/secrets/store-token.json']){
 try{const j=JSON.parse(fs.readFileSync(f,'utf8'));const k=Object.keys(j);
 console.log(f,'keys=',k.join(','),'scope_len=',(j.scope||'').length,'has_refresh=',!!(j.refresh_token),'expires_in=',j.expires_in,'expires_at=',j.expires_at,'token_len=',(j.access_token||'').length);
 }catch(e){console.log(f,'ERR',e.message)}
}
