
const fs=require('fs'),path=require('path');
const D='stores/wardrobeclear/data/店铺/核验-2026-11-14';
const strip=(html)=>{let s=html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ');const main=(s.match(/<main[\s\S]*?<\/main>/i)||s.match(/<body[\s\S]*?<\/body>/i)||[s])[0];return main.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&rsquo;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();};
for (const f of fs.readdirSync(D).filter(f=>f.endsWith('.html'))) {
  const html=fs.readFileSync(path.join(D,f),'utf8');
  console.log('\n===== '+f+' ('+html.length+' bytes) =====');
  if (f==='checkout-page.html'){ console.log(JSON.stringify(html)); continue; }
  const t=strip(html);
  console.log(t.slice(0,5000));
  console.log('--- KEY CHECKS ---');
  for (const [k,re] of [['6.99',/6[.,]99/],['$30/free',/\$30|free shipping|Free standard/i],['10-17',/10\s*[–\-—]\s*17/],['D31/31 days',/\b31\b|D31|thirty[- ]one/i],['return window 30',/\b30\b/],['237',/\b237\b/],['countries list',/worldwide|237 countr/i],['refund',/refund/i]]) {
    console.log('  '+k+':', re.test(t));
  }
}
const probe=JSON.parse(fs.readFileSync(path.join(D,'storefront-probe.json'),'utf8'));
console.log('\n--- 429/headers recap ---');
for (const k of Object.keys(probe.steps.shippingRatesUnder30||{})) console.log(k, JSON.stringify(probe.steps.shippingRatesUnder30[k]).slice(0,300));
console.log('checkoutRedirect', JSON.stringify(probe.steps.checkoutRedirect));
console.log('checkoutPage', JSON.stringify(probe.steps.checkoutPage));
console.log('pages status', JSON.stringify(Object.fromEntries(Object.entries(probe.steps.pages).map(([k,v])=>[k,{status:v.status,location:v.location,title:v.title}]))));
