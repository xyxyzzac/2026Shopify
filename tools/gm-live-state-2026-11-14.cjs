
const UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'};
(async()=>{
  // products.json
  const pr = await fetch('https://glomyx.com/products.json?limit=5',{headers:UA});
  const pj = await pr.text();
  console.log('products.json =>', pr.status, 'len', pj.length);
  try { const j = JSON.parse(pj); console.log(' products count:', (j.products||[]).length, 'first:', (j.products||[]).slice(0,3).map(p=>p.title+'/'+((p.variants||[]).map(v=>v.price).join('|'))).join(' ; ')); } catch(e){ console.log(' parse fail', pj.slice(0,200)); }
  // cart.js
  const cr = await fetch('https://glomyx.com/cart.js',{headers:UA});
  console.log('cart.js =>', cr.status, (await cr.text()).slice(0,200));
  // homepage signals
  const hr = await fetch('https://glomyx.com/?cb='+Date.now(),{headers:UA});
  const h = await hr.text();
  const sig = {
    addToCart: /add to cart|Add to Cart|sold out|Sold out/i.test(h),
    buyNow: /buy it now|Buy it now|Buy Now/i.test(h),
    passwordGate: /ENTER USING PASSWORD|enter using password|Opening soon|opening soon|coming soon|Coming Soon/i.test(h),
    paymentIcons: (h.match(/visa|mastercard|paypal|apple pay|shop pay/gi)||[]).slice(0,8),
    cartLink: /\/cart"/.test(h),
    title: (h.match(/<title>([\s\S]*?)<\/title>/)||[])[1]||'',
    len: h.length,
  };
  console.log('homepage =>', hr.status, JSON.stringify(sig));
  // checkout probe (GET, empty cart)
  const co = await fetch('https://glomyx.com/checkout',{headers:UA,redirect:'manual'});
  console.log('checkout GET =>', co.status, 'loc=', co.headers.get('location')||'-');
  // robots/store open state via sitemap
  const sm = await fetch('https://glomyx.com/sitemap.xml',{headers:UA});
  console.log('sitemap =>', sm.status);
})();
