const fs=require('fs'),crypto=require('crypto');
const T=JSON.parse(fs.readFileSync('.tools/secrets/store-token-wc.json','utf8')).access_token||JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
console.log('token file ok, len='+T.length);
