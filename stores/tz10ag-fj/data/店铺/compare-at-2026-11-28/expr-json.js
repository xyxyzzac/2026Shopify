(() => {
  const out = {};
  const scripts = [].slice.call(document.querySelectorAll('script[type="application/json"]'));
  const withCmp = scripts.filter((s) => (s.textContent || '').indexOf('compare_at_price') >= 0);
  out.jsonScriptCount = scripts.length;
  out.withCompareAt = withCmp.length;
  out.ids = scripts.map((s) => s.id || (s.dataset && s.dataset.productJson) || '(no-id)').slice(0, 14);
  if (withCmp.length) out.snippet = withCmp[0].textContent.replace(/\s+/g, ' ').slice(0, 900);
  const meta = window.ShopifyAnalytics && window.ShopifyAnalytics.meta;
  out.metaProductKeys = meta && meta.product ? Object.keys(meta.product) : null;
  out.metaVariant0 = meta && meta.product && meta.product.variants ? meta.product.variants[0] : null;
  out.compareElCount = document.querySelectorAll('hdt-compare-at-price').length;
  out.hdtMoneyAll = [].slice.call(document.querySelectorAll('.hdt-product__price .hdt-money')).map((e) => e.textContent.trim());
  out.saleOuter = document.querySelector('.hdt-price__sale') ? document.querySelector('.hdt-price__sale').outerHTML.replace(/\s+/g, ' ').slice(0, 600) : null;
  return JSON.stringify(out);
})()
