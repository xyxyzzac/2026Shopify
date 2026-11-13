const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/live-market-geo.json','utf8').replace(/^\uFEFF/,'');
const j=JSON.parse(raw);
console.log(JSON.stringify(j,null,1));
