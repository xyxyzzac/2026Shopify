
const UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'};
function text(html){
  let h = html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ');
  h = h.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&euro;/g,'EUR').replace(/&#8364;/g,'EUR').replace(/&[a-z]+;/g,' ');
  return h.replace(/\s+/g,' ').trim();
}
(async()=>{
  const r = await fetch('https://glomyx.com/policies/shipping-policy?cb='+Date.now(),{headers:UA});
  const html = await r.text();
  const t = text(html);
  const i = t.indexOf('Shipping');
  console.log('STATUS', r.status, 'TEXTLEN', t.length);
  // print region likely holding policy
  for (const kw of ['Europe','European Union','29','3.99','10','17','United Kingdom','Switzerland','Norway','business days','working days']) {
    const idx = t.indexOf(kw);
    console.log('KW['+kw+'] idx=', idx, idx>=0? JSON.stringify(t.slice(Math.max(0,idx-160), idx+200)) : '');
  }
  console.log('--- policy chunk ---');
  console.log(t.slice(0, 3500));
})();
