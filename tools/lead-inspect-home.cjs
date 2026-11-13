
const fs=require('fs');
const t=fs.readFileSync('.tools/wc-home.html','utf8');
const show=(label,re)=>{ const m=t.match(re); console.log('---',label, m? m[0].replace(/\s+/g,' ').slice(0,900) : 'NOT FOUND'); };
show('USD/EUR words', /.{200}(USD|EUR|CAD|GBP).{400}/);
show('country-ish button', /.{150}(HK|Hong Kong|country|Country).{300}/i);
show('localization class', /.{100}localization.{300}/i);
show('header buttons', /.{80}<button[^>]*(country|currency|language)[^>]*>.{200}/i);
// list all option values
const opts=[...t.matchAll(/<option[^>]*>([^<]{0,40})<\/option>/g)].map(m=>m[1].trim()).filter(Boolean);
console.log('OPTIONS count', opts.length, JSON.stringify(opts.slice(0,40)));
