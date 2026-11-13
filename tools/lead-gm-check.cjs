
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
(async()=>{
  for (const u of ['https://glomyx.com/','https://tz10ag-fj.myshopify.com/']) {
    try {
      const r = await fetch(u, { headers:{'User-Agent':UA}, redirect:'manual' });
      const t = await r.text();
      console.log(u, '=>', r.status, 'loc=', r.headers.get('location')||'-', 'len=', t.length, 'pwdPage=', /shopify-section-password|password_page|Opening soon|is-opened\"?\s*:\s*false|enter the password/i.test(t), 'title=', (t.match(/<title>([^<]*)<\/title>/i)||[])[1]);
    } catch(e){ console.log(u,'ERR',String(e.message).slice(0,120)); }
    await new Promise(r=>setTimeout(r, 4000));
  }
})();
