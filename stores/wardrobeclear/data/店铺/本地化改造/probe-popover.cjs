
const fs=require('fs');
const BASE='https://wardrobeclear.com';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
(async()=>{
  const r=await fetch(BASE+'/?sections=popover-currencies',{headers:{'User-Agent':UA,'Accept':'application/json','Accept-Language':'en-US,en;q=0.9'}});
  const t=await r.text();
  fs.writeFileSync('stores/wardrobeclear/data/店铺/本地化改造/evidence/sections-popover-currencies.json',t);
  console.log('status',r.status,'bytes',t.length);
  let j=null;try{j=JSON.parse(t);}catch(e){}
  if(j){for(const k of Object.keys(j)) {const h=j[k]||''; console.log('section',k,'bytes',h.length, 'countries', (h.match(/\?country=[A-Z]{2}/g)||[]).length, 'has hdt-loc', /hdt-loc-btn/.test(h), 'langBtn', /locale_code|hdt-loc-btn--language|popover-languages/.test(h)); console.log(h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,600));}}
  else console.log(t.slice(0,300));
})().catch(e=>{console.log('ERR',e.message)});
